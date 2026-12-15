import { expect, test, type Page } from '@playwright/test'
const path = '/solutions/school-food-safety/selector'
const enabled = process.env.NEXT_PUBLIC_SCHOOL_SELECTOR === '1'
const btn = (p: Page, name: string) => p.locator('.ss-app').getByRole('button', { name, exact: true })
async function enter(page: Page, url = path) {
  await page.goto(url)
  await expect(page.locator('.ss-options').first()).toBeVisible()
  await btn(page, '学校 / 幼儿园').click()
  await btn(page, '改造现有食堂').click()
  await btn(page, '单个场所').click()
  await btn(page, '下一步').click()
}

test('switch controls discovery and direct access', async ({ page }) => {
  await page.goto('/solutions/school-food-safety')
  await expect(page.locator('.school-hero__actions a[href*="/selector"]')).toHaveCount(enabled ? 1 : 0)
  const sitemap = await (await page.request.get('/sitemap.xml')).text()
  expect(sitemap.includes(path)).toBe(enabled)
  if (!enabled) {
    await page.goto(path)
    await expect(page.locator('.ss-app')).toHaveCount(0)
    expect((await page.request.get('/api/school-selector/catalog')).status()).toBe(404)
  }
})
test.describe('interactive selector', () => {
  test.skip(!enabled, 'Requires selector-enabled build')
  test('priority limits, retained state, clearing and independent checklist', async ({ page }) => {
    await enter(page)
    for (const task of ['留样与台账', '食品快检', '带量食谱', '环境与巡更']) await btn(page, task).click()
    await expect(page.locator('.ss-error')).toContainText('已选三项')
    await btn(page, '下一步').click()
    const questions = page.locator('.ss-app fieldset')
    await expect(questions).toHaveCount(4)
    for (const [i, key] of ['有', '没有', '有', '不确定'].entries())
      await questions.nth(i).getByRole('button', { name: key, exact: true }).click()
    await btn(page, '查看初步建议').click()
    await expect(page.locator('.ss-row').first()).toContainText('AI 智能留样仪')
    await expect(page.locator('.ss-row').nth(1)).toContainText('暂缓换机')
    await btn(page, '修改需求').click()
    for (const task of ['留样与台账', '食品快检']) await btn(page, task).click()
    await btn(page, '下一步').click()
    await expect(questions).toHaveCount(1)
    await btn(page, '查看初步建议').click()
    await expect(page.locator('.ss-row')).toHaveCount(1)
    await expect(page.locator('.ss-card').first()).not.toContainText('留样')
    await expect(page.locator('.ss-row')).toContainText('食谱')
    await page.emulateMedia({ media: 'print' })
    await expect(page.locator('.ss-card').first()).not.toContainText(/留样|快检/)
    await expect(page.locator('.ss-row')).toBeVisible()
  })
  test('examples cannot send, both languages usable, narrow viewport', async ({ page }) => {
    for (const [url, lang] of [
      [path, 'zh'],
      ['/en' + path, 'en'],
    ]) {
      for (const width of [320, 375, 390, 768, 1440]) {
        await page.setViewportSize({ width, height: 860 })
        await page.goto(url)
        await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', new RegExp(url + '$'))
        await expect(page.locator('h1')).toHaveCount(1)
        await page
          .locator('.ss-app aside button')
          .nth(width === 320 ? 2 : 1)
          .click()
        await expect(page.locator('.ss-row').first()).toBeVisible()
        await expect(page.locator('.ss-app form')).toHaveCount(0)
        await expect(page.locator('.ss-app h2')).toContainText(lang === 'en' ? 'Example' : '示例')
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy()
      }
    }
  })
  test('guide preselection, catalogue outage and print privacy', async ({ page }) => {
    await page.route('**/api/school-selector/catalog', (r) => r.abort())
    await enter(page, path + '#sample')
    await expect(btn(page, '留样与台账')).toHaveAttribute('aria-pressed', 'true')
    await btn(page, '下一步').click()
    for (const field of await page.locator('.ss-app fieldset').all())
      await field.getByText('不确定', { exact: true }).click()
    await btn(page, '查看初步建议').click()
    await expect(page.locator('.ss-row')).toContainText('R05')
    await expect(page.locator('.ss-app')).toContainText('暂未核对')
    await btn(page, '请技术人员核对').click()
    await page.emulateMedia({ media: 'print' })
    await expect(page.locator('.ss-form')).toBeHidden()
    await expect(page.locator('.ss-row')).toBeVisible()
  })
  test('keyboard, return from guidance, re-confirmation and detached retry', async ({ page }) => {
    let revision = 0
    const sent: { selector?: unknown; requestId: string }[] = []
    await page.route('**/api/school-selector/catalog', (route) =>
      route.fulfill({
        json: {
          available: true,
          unavailable: false,
          models: [{ slug: 'example', model: 'TEST-' + ++revision, updated: String(revision) }],
        },
      }),
    )
    await page.route('**/api/inquiry', async (route) => {
      sent.push(route.request().postDataJSON())
      if (sent.length === 1) return route.fulfill({ status: 409, json: { code: 'REVIEW_SELECTION' } })
      if (sent.length === 2) return route.abort()
      return route.fulfill({ status: 201, json: { reference: 'TEST-FORM' } })
    })
    await enter(page, path + '#guide-test')
    await expect(btn(page, '食品快检')).toHaveAttribute('aria-pressed', 'true')
    await btn(page, '下一步').press('Enter')
    await btn(page, '没有').press('Space')
    await btn(page, '查看初步建议').press('Enter')
    await expect(page.locator('.ss-row')).toContainText('TEST-')
    await page.locator('.ss-row a[href$="#device-test"]').click()
    await expect(page.locator('#device-test')).toBeAttached()
    await page.goBack()
    await expect(page.locator('.ss-row')).toContainText('TEST-')
    await btn(page, '请技术人员核对').click()
    await page.locator('#inquiry-scenario').selectOption('school')
    await page.locator('#inquiry-contact').fill('retry@verification.invalid')
    await page.locator('input[name=consent]').check()
    const submit = page.locator('.ss-form button[type=submit]')
    await submit.click()
    await expect(submit).toBeDisabled()
    await btn(page, '我已重新核对建议').click()
    await expect(submit).toBeEnabled()
    await page.locator('.ss-form > label input[type=checkbox]').uncheck()
    await submit.click()
    await expect(page.locator('.form-error-summary')).toBeVisible()
    await expect(page.locator('#inquiry-contact')).toHaveValue('retry@verification.invalid')
    await submit.click()
    await expect(page.locator('.form-success code')).toHaveText('TEST-FORM')
    expect(sent[0].selector).toBeTruthy()
    expect(sent[1].selector).toBeUndefined()
    expect(sent[2]).toEqual(sent[1])
  })
  test('example and refresh do not inflate conversion events', async ({ page }) => {
    const metrics: string[] = []
    await page.exposeFunction('captureSelectorEvent', (name: string) => metrics.push(name))
    await page.addInitScript(() => {
      const target = window as unknown as {
        plausible: (name: string) => void
        captureSelectorEvent: (name: string) => void
      }
      target.plausible = (name) => target.captureSelectorEvent(name)
    })
    await page.goto(path)
    await page.locator('.ss-app aside button').first().click()
    await expect(page.locator('.ss-row').first()).toBeVisible()
    await page.reload()
    await expect(page.locator('.ss-app aside button').first()).toBeVisible()
    await btn(page, '学校 / 幼儿园').click()
    await btn(page, '改造现有食堂').click()
    await expect
      .poll(() => metrics.filter((m) => m.startsWith('selector_')))
      .toEqual(['selector_view', 'selector_start'])
  })
  test('static fallback links without scripts', async ({ browser, baseURL }) => {
    const p = await browser.newPage({ javaScriptEnabled: false, baseURL })
    try {
      await p.goto(path)
      await expect(p.locator('noscript a[href$="#sample-selection"]')).toBeVisible()
      await expect(p.locator('noscript a[href="/contact"]')).toBeVisible()
    } finally {
      await p.close()
    }
  })
})
