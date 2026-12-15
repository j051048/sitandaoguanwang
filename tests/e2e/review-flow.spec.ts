import { expect, test, type APIResponse } from '@playwright/test'
import { randomUUID } from 'node:crypto'

const env = process.env
const isolated = env.BACKEND_VERIFY_RUN_ID && env.SEED_ADMIN_EMAIL === 'admin@verification.invalid' &&
  /^http:\/\/127\.0\.0\.1:\d+$/.test(env.PLAYWRIGHT_BASE_URL || '') &&
  env.PLAYWRIGHT_BASE_URL === env.NEXT_PUBLIC_SITE_URL

test('送审、改稿、定时发布与历史恢复都绑定当前版本', async ({ page, baseURL, browser }, info) => {
  test.skip(!isolated || baseURL !== env.NEXT_PUBLIC_SITE_URL || info.project.name.includes('mobile'), '仅在隔离库执行一次')
  const session = page.request
  const password = env.SEED_ADMIN_PASSWORD
  const ok = async (response: APIResponse) => {
    const body = await response.json()
    expect(response.ok(), JSON.stringify(body?.errors || body?.error || response.status())).toBeTruthy()
    return body
  }
  const login = '/api/users/login'
  const signIn = async (email: string) => {
    const response = await session.post(login, { data: { email, password } })
    expect(response.ok()).toBeTruthy()
    const { token } = await response.json()
    return browser.newContext({ baseURL, extraHTTPHeaders: { Authorization: 'JWT ' + token } })
  }
  const adminContext = await signIn(env.SEED_ADMIN_EMAIL!)
  const admin = adminContext.request
  const staff = async (role: string) => {
    const email = role + '-' + randomUUID() + '@verification.invalid'
    await ok(await admin.post('/api/users', { data: { name: 'QA ' + role, role, email, password } }))
    return signIn(email)
  }
  const editor = await staff('editor')
  const reviewer = await staff('reviewer')
  const data = {
    title: '验收测试产品', slug: 'qa-' + randomUUID(), model: 'V-01', category: 'rapid-testing',
    description: '测试生产构建使用的产品介绍，仅用于验收。', imagePath: '/images/efd-f-pro.webp',
    sections: [{ heading: '测试', text: '初稿内容' }], _status: 'draft',
  }
  const { doc } = await ok(await admin.post('/api/products?draft=true', { data }))
  const id = doc.id
  const path = '/api/products/' + id
  const draft = path + '?draft=true&depth=0'
  const read = async () => ok(await admin.get(draft))
  const patch = async (fields: object) => ok(await admin.patch(draft, { data: fields }))
  const submit = async () => {
    await ok(await editor.request.patch(draft, { data: { reviewStatus: 'pending' } }))
    const row = await read()
    expect(row.reviewStatus).toBe('pending')
    expect(row.reviewFingerprint).toMatch(/^[a-f0-9]{64}$/)
    return { collection: 'products', id, updatedAt: row.updatedAt, fingerprint: row.reviewFingerprint, action: 'approve' }
  }
  const approve = (decision: object) => reviewer.request.post('/api/review', { data: decision })
  const cron = async () => ok(await admin.get('/api/cron/publish', { headers: { Authorization: 'Bearer ' + env.CRON_SECRET } }))
  const due = '2025-01-01T12:00:00.000Z'
  const history = '/api/admin/versions'
  try {
    expect((await admin.patch(path, { data: { _status: 'published' } })).status()).toBe(400)
    expect((await editor.request.patch(draft, { data: { reviewStatus: 'approved' } })).status()).toBe(403)
    expect((await editor.request.patch(draft, { data: { reviewStatus: 'pending' } })).status()).toBe(400)
    await patch({ evidence: '验收规格书第 3 页', englishTitle: 'Reviewed sample', englishDescription: 'Product summary',
      englishBody: '## Introduction\nThis is the first paragraph.\nSecond paragraph.' })
    await patch({ englishTitle: '   ', englishDescription: '', englishBody: null })
    expect((await read()).englishTitle).toBe('Reviewed sample')
    expect((await read()).englishBody).toContain('Second paragraph.')
    const first = await submit()
    expect((await editor.request.post('/api/review', { data: first })).status()).toBe(403)
    await patch({ title: '修订一版' })
    expect((await read()).reviewStatus).toBe('draft')
    const next = await submit()
    expect((await approve(first)).status()).toBe(409)
    await ok(await approve(next))
    expect((await read()).reviewStatus).toBe('approved')
    await patch({ publishAt: due })
    expect((await read()).reviewStatus).toBe('approved')
    await patch({ sections: [{ heading: '测试', text: '修订后内容' }] })
    const changed = await read()
    expect(changed.reviewStatus).toBe('draft')
    expect(changed.publishAt).toBeFalsy()
    expect(changed.reviewFingerprint).toBeFalsy()
    await patch({ publishAt: due })
    if (env.SCHEDULED_PUBLISH_ENABLED === 'true') {
      expect((await cron()).failed.some((item: { id: number }) => item.id === id)).toBeTruthy()
      expect((await read()).publishAttempts).toBe(1)
    }
    await ok(await approve(await submit()))
    if (env.SCHEDULED_PUBLISH_ENABLED === 'true') {
      expect((await cron()).published.some((item: { id: number }) => item.id === id)).toBeTruthy()
    } else {
      await ok(await admin.patch(path, { data: { _status: 'published' } }))
    }
    expect((await ok(await admin.get(path)))._status).toBe('published')
    await patch({ title: '新的草稿', englishTitle: 'Pending translation' })
    expect((await ok(await admin.get(path))).englishTitle).toBe('Reviewed sample')
    expect((await read()).englishTitle).toBe('Pending translation')
    const before = await read()
    const list = history + '?collection=products&id=' + id
    const versions = (await ok(await admin.get(list))).versions
    const versionId = versions.at(-1).id
    const preview = await ok(await admin.get(list + '&versionId=' + versionId))
    const restore = { id, versionId, updatedAt: preview.updatedAt }
    expect(preview.changes.some((item: { field: string }) => item.field === 'title')).toBeTruthy()
    const restored = await ok(await editor.request.post(history, { data: restore }))
    expect(restored.id).toBe(id)
    expect((await read()).title).toBe(data.title)
    expect((await read()).reviewStatus).toBe('draft')
    expect((await ok(await admin.get(path))).title).toBe('修订一版')
    expect((await admin.post(history, { data: restore })).status()).toBe(409)
    const stale = await admin.patch(draft + '&autosave=true', {
      headers: { 'x-zhz-draft-version': before.updatedAt }, data: { title: '旧窗口残留' },
    })
    expect(stale.status()).toBe(409)
    expect((await read()).title).toBe(data.title)
    // A03：手动保存同样带版本。两人交错保存时，后提交的旧窗口被拒绝，且不会覆盖已保存的内容。
    const openedByFirst = await read()
    await ok(await editor.request.patch(draft, { data: { sections: [{ heading: '测试', text: '另一位内勤保存的内容' }] } }))
    expect((await read()).sections[0].text).toBe('另一位内勤保存的内容')
    const staleManual = await admin.patch(draft, {
      headers: { 'x-zhz-draft-version': openedByFirst.updatedAt }, data: { title: '旧窗口的手动保存' },
    })
    expect(staleManual.status()).toBe(409)
    expect((await read()).sections[0].text).toBe('另一位内勤保存的内容')
    expect((await read()).title).toBe(data.title)
    const confirmed = await read()
    await ok(await admin.patch(draft, {
      headers: { 'x-zhz-draft-version': confirmed.updatedAt }, data: { title: '核对差异后重新保存' },
    }))
    expect((await read()).title).toBe('核对差异后重新保存')
    // A05：只改英文、只换顺序，也要在版本差异里看见；恢复后仍可再恢复回去。
    const listNow = async () => (await ok(await admin.get(list))).versions
    const previewOf = async (versionId: string) => ok(await admin.get(list + '&versionId=' + versionId))
    const englishVersion = (await listNow())[0]
    await patch({ englishTitle: 'Only the English title changed' })
    const englishPreview = await previewOf(englishVersion.id)
    expect(englishPreview.changes.some((item: { field: string }) => item.field === 'englishTitle')).toBeTruthy()
    await patch({ sections: [{ heading: '一', text: '第一段' }, { heading: '二', text: '第二段' }] })
    const expanded = await read()
    expect(expanded.sections.length).toBe(2)
    const expandedVersion = (await listNow())[0]
    await patch({ sections: [expanded.sections[1], expanded.sections[0]] })
    const reorderPreview = await previewOf(expandedVersion.id)
    const order = reorderPreview.changes.find((item: { field: string }) => item.field === 'sections.order')
    expect(order, JSON.stringify(reorderPreview.changes)).toBeTruthy()
    expect(order.before).toBe('一 → 二')
    expect(order.after).toBe('二 → 一')
    await ok(await editor.request.post(history, { data: { id, versionId: expandedVersion.id, updatedAt: reorderPreview.updatedAt } }))
    expect((await read()).sections[0].text).toBe('第一段')
    const restoredAgain = (await listNow()).find((row: { title: string }) => row.title === '新的草稿')
    expect(restoredAgain).toBeTruthy()
    const undoPreview = await previewOf(restoredAgain.id)
    expect(undoPreview.media && typeof undoPreview.media).toBe('object')
    await ok(await editor.request.post(history, { data: { id, versionId: restoredAgain.id, updatedAt: undoPreview.updatedAt } }))
    expect((await read()).title).toBe('新的草稿')
    expect((await page.request.post(history, { data: { id, versionId: restoredAgain.id, updatedAt: undoPreview.updatedAt } })).status()).toBe(401)
    const copy = await ok(await admin.post('/api/admin/products/duplicate', { data: { id } }))
    const copied = await ok(await admin.get('/api/products/' + copy.id + '?draft=true'))
    expect(copied.model).toBeFalsy()
    expect(copied.evidence).toBeFalsy()
    expect(copied.reviewStatus).toBe('draft')
    await admin.delete('/api/products/' + copy.id)
  } finally {
    await editor.close()
    await reviewer.close()
    await admin.delete(path)
    await adminContext.close()
  }
})

test('320 像素校园入口、指南与角色按钮完整可见', async ({ page }, info) => {
  test.skip(info.project.name.includes('mobile'), '此处独立设置窄屏宽度')
  await page.setViewportSize({ width: 320, height: 800 })
  for (const language of ['', '/en']) {
    for (const path of ['/solutions/school-food-safety', '/support/school-kitchen']) {
      await page.goto(language + path)
      await expect(page.locator('main h1')).toBeVisible()
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), language + path).toBe(0)
      expect(await page.locator('.school-day-tabs button, .school-guide .text-link, .school-guide-link').evaluateAll(
        nodes => nodes.every(node => node.getBoundingClientRect().right <= innerWidth),
      )).toBeTruthy()
    }
  }
})
