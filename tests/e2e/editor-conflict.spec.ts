import { test, expect, type Page } from '@playwright/test'
import { randomUUID } from 'node:crypto'

test('两名内勤保留本页输入，核对期间再次变更必须重新确认', async ({ browser, baseURL }, info) => {
  const env = process.env
  test.skip(info.project.name.includes('mobile') || !env.BACKEND_VERIFY_RUN_ID ||
    !/^http:\/\/127\.0\.0\.1:\d+$/.test(baseURL || '') || baseURL !== env.NEXT_PUBLIC_SITE_URL ||
    env.SEED_ADMIN_EMAIL !== 'admin@verification.invalid', '仅在临时验证库执行')
  const password = env.SEED_ADMIN_PASSWORD
  const open = async (email: string) => {
    const context = await browser.newContext({ baseURL, viewport: { width: 1440, height: 900 } })
    const login = await context.request.post('/api/users/login', { data: { email, password } })
    expect(login.ok()).toBeTruthy()
    const headers = { Authorization: 'JWT ' + (await login.json()).token }
    return { context, headers, page: await context.newPage(), request: context.request }
  }
  const a = await open(env.SEED_ADMIN_EMAIL!)
  const email = randomUUID() + '@verification.invalid'
  const created = await a.request.post('/api/users', { headers: a.headers, data: { role: 'editor', name: '内勤乙', email, password } })
  expect(created.ok()).toBeTruthy()
  const b = await open(email)
  try {
    const result = await a.request.post('/api/products?draft=true', { headers: a.headers, data: {
      title: '验收草稿', slug: 'qa-' + randomUUID(), category: 'rapid-testing', description: '隔离测试用产品说明', model: 'T01', _status: 'draft',
    } })
    const { doc } = await result.json()
    const api = '/api/products/' + doc.id
    const read = async () => (await a.request.get(api + '?draft=true&depth=0', { headers: a.headers })).json()
    const input = (page: Page) => page.locator('#field-title:enabled')
    const saved = async (title: string) => expect.poll(async () => (await read()).title, { timeout: 12000 }).toBe(title)
    await Promise.all([a, b].map(async ({ page }) => {
      await page.goto('/admin/collections/products/' + doc.id, { waitUntil: 'domcontentloaded' })
      await expect(input(page)).toBeVisible()
    }))
    await input(a.page).fill('甲第一次修改')
    await saved('甲第一次修改')
    const conflict = b.page.waitForResponse(r => r.url().includes(api) && r.request().method() === 'PATCH' && r.status() === 409)
    await input(b.page).fill('乙保留的标题')
    await conflict
    await b.page.getByRole('button', { name: '核对最新差异' }).first().click()
    await expect(b.page.getByText('服务器 → 本页将保存的内容').first()).toBeVisible()
    // Payload holds a document lock. Use a second request by its current owner.
    const third = await b.request.patch(api + '?draft=true', {
      headers: { ...b.headers, 'x-zhz-draft-version': (await read()).updatedAt }, data: { title: '另一标签页再次更新' },
    })
    expect(third.ok()).toBeTruthy()
    const confirm = b.page.getByRole('button', { name: '确认以本页内容重新保存' }).first()
    await confirm.click()
    await expect(b.page.getByText(/内容再次变化/).first()).toBeVisible()
    await expect(input(b.page)).toHaveValue('乙保留的标题')
    expect((await read()).title).toBe('另一标签页再次更新')
    await info.attach('冲突重新确认', { body: await b.page.screenshot(), contentType: 'image/png' })
    await confirm.click()
    await saved('乙保留的标题')
    expect((await read())._status).toBe('draft')
    await a.request.delete(api, { headers: a.headers })
  } finally {
    await Promise.all([a.context.close(), b.context.close()])
  }
})
