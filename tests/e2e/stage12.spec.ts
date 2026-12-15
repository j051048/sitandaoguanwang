import { test, expect, type APIResponse } from '@playwright/test'
import { randomUUID } from 'node:crypto'
import { schoolSolutionGroups, groupCatalogHref } from '../../src/data/school-solution-groups'
import { schoolQuestions } from '../../src/data/school-questions'

const env = process.env
const json = async (res: APIResponse) => {
  expect(res.ok(), res.url().split('?')[0] + ' HTTP ' + res.status()).toBeTruthy()
  return res.json()
}

test('四类稿件交错保存、历史恢复与撤销', async ({ request: session, browser, baseURL }, info) => {
  test.skip(info.project.name.includes('mobile') || !env.BACKEND_VERIFY_RUN_ID ||
    !/^http:\/\/127\.0\.0\.1:\d+$/.test(baseURL || '') || baseURL !== env.NEXT_PUBLIC_SITE_URL ||
    env.SEED_ADMIN_EMAIL !== 'admin@verification.invalid', '仅在隔离库执行一次')
  const password = env.SEED_ADMIN_PASSWORD
  const login = '/api/users/login'
  const signIn = async (email: string) => {
    const { token } = await json(await session.post(login, { data: { email, password } }))
    return browser.newContext({ baseURL, extraHTTPHeaders: { Authorization: 'JWT ' + token } })
  }
  const admin = await signIn(env.SEED_ADMIN_EMAIL!)
  const request = admin.request
  const email = randomUUID() + '@verification.invalid'
  await json(await request.post('/api/users', { data: { email, password, name: '编辑乙', role: 'editor' } }))
  const other = await signIn(email)
  try {
    for (const collection of ['products', 'articles', 'solutions', 'cases']) {
      const path = '/api/' + collection
      const first = (await json(await request.get(path + '?limit=1&depth=0&where[_status][equals]=published'))).docs[0]
      const url = path + '/' + first.id
      const draft = url + '?draft=true&depth=0'
      const history = '/api/admin/versions'
      const list = history + '?collection=' + collection + '&id=' + first.id
      const read = async () => json(await request.get(draft))
      const initial = await read()
      const change = async (title: string) => json(await request.patch(draft, { data: { title, coverAltEn: title, seoTitleEn: title } }))
      const saveA = 'A-' + randomUUID()
      const saveB = 'B-' + randomUUID()
      await change(saveA)
      const before = await read()
      const stale = async (stamp: string, auto: boolean) => {
        const res = await other.request.patch(draft + (auto ? '&autosave=true' : ''), {
          headers: { 'x-zhz-draft-version': stamp }, data: { title: '过期写入' },
        })
        expect(res.status()).toBe(409)
      }
      await stale(initial.updatedAt, false)
      await stale(initial.updatedAt, true)
      await change(saveB)
      await stale(before.updatedAt, false)
      const rows = (await json(await request.get(list))).versions
      const version = (title: string) => rows.find((v: { title: string }) => v.title === title).id
      const restore = async (versionId: number) => {
        const preview = await json(await other.request.get(list + '&versionId=' + versionId))
        expect(preview.changes.map((v: { field: string }) => v.field)).toEqual(expect.arrayContaining(['title', 'seoTitleEn', 'coverAltEn']))
        const data = { id: first.id, collection, versionId, updatedAt: preview.updatedAt }
        expect((await json(await other.request.post(history, { data }))).id).toBe(first.id)
        expect((await request.post(history, { data })).status()).toBe(409)
        await stale(preview.updatedAt, true)
        expect((await json(await request.get(url))).title).toBe(first.title)
      }
      await restore(version(saveA))
      expect(await read()).toMatchObject({ title: saveA, coverAltEn: saveA, seoTitleEn: saveA, _status: 'draft' })
      await restore(version(saveB))
      expect(await read()).toMatchObject({ title: saveB, coverAltEn: saveB, seoTitleEn: saveB })
      await json(await request.patch(draft, { data: { coverAltEn: '', seoTitleEn: ' ' } }))
      expect(await read()).toMatchObject({ coverAltEn: saveB, seoTitleEn: saveB })
      await json(await request.patch(draft, { data: { title: initial.title, coverAltEn: initial.coverAltEn || '__ZHZ_CONFIRMED_CLEAR_TRANSLATION__', seoTitleEn: initial.seoTitleEn || '__ZHZ_CONFIRMED_CLEAR_TRANSLATION__' } }))
      expect((await read()).coverAltEn || null).toBe(initial.coverAltEn || null)
    }
  } finally { await other.close(); await admin.close() }
})

test('双语校园方案、六组目录、十问及站内搜索', async ({ page, request }) => {
  for (const locale of ['zh', 'en'] as const) {
    const prefix = locale === 'en' ? '/en' : ''
    await page.goto(prefix + '/solutions/school-food-safety')
    await expect(page.locator('#school-questions details')).toHaveCount(10)
    const schema = await page.locator('script[type="application/ld+json"]').allTextContents()
    const entities = schema.flatMap(s => JSON.parse(s).mainEntity || [])
    for (const q of schoolQuestions) {
      const row = page.locator('#q-' + q.id)
      await expect(row).toContainText(q.q[locale])
      const answer = entities.find(e => e.name === q.q[locale])?.acceptedAnswer.text
      expect(answer).toContain(q.answer[locale])
      expect(answer).toContain(q.boundary[locale])
    }
    for (const group of schoolSolutionGroups) {
      const href = groupCatalogHref(group, locale)
      await expect(page.locator('#school-group-' + group.key + ' a[href="' + href + '"]')).toHaveCount(1)
      const html = await (await request.get(href)).text()
      expect(html.includes(group[locale].capability)).toBeTruthy()
      expect(html.includes('group=' + group.key)).toBeTruthy()
    }
    await page.goto(prefix + '/support/school-kitchen')
    await expect(page.locator('#equipment-guide a')).toHaveCount(6)
  }
  for (const term of ['学校食安平台', '食品安全快检', '智能留样柜', '学校食堂留样', '带量食谱']) {
    await page.goto('/search?q=' + encodeURIComponent(term))
    await expect(page.locator('main a[href*="/solutions/school-food-safety"]').first()).toBeVisible()
  }
})
