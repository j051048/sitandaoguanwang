import assert from 'node:assert/strict'
import { chromium, expect } from '@playwright/test'
import { writeFileSync } from 'node:fs'

const baseURL = process.env.PLAYWRIGHT_BASE_URL
assert.equal(new URL(baseURL).hostname, '127.0.0.1')
const out = process.argv[2] || '.local'
const browser = await chromium.launch({ channel: process.env.SMOKE_BROWSER_CHANNEL })
const specs = [
  { route: '/', wait: '.spq-showcase-foot a', action: '.spq-showcase-foot a' },
  { route: '/products', wait: '.spq-product-card', action: '.spq-product-card' },
  { route: '/products/category/food-safety', wait: '.spq-subcategory-tabs button', action: '.spq-subcategory-tabs button' },
  { route: '/products/422', wait: '.spq-product-actions a', action: '.spq-product-actions a' },
  { route: '/solutions', wait: '.spq-solution-card', action: '.spq-solution-card' },
  { route: '/cases', wait: '.spq-case-card', action: '.spq-case-card' },
  { route: '/news', wait: '.spq-news-row', action: '.spq-news-row h2 a' },
  { route: '/about', wait: '.spq-about-article h1', action: '.spq-about-aside nav a' },
  { route: '/about/services', wait: '.spq-about-article h1', action: '.spq-about-aside nav a' },
  { route: '/contact', wait: 'form.spq-form', action: 'form.spq-form button[type="submit"]' },
  { route: '/materials', wait: '.spq-doc-card', action: '.spq-doc-card-actions a' },
  { route: '/search?q=' + encodeURIComponent('浮标'), wait: '.spq-search-results li', action: '.spq-search-results a' },
  { route: '/sitemap', wait: '.spq-sitemap-card', action: '.spq-sitemap-card a' },
]
const results = []
const errors = []

async function check(width, spec, index) {
  const page = await browser.newPage({
    baseURL,
    viewport: { width, height: 900 },
    isMobile: width <= 390,
    hasTouch: width <= 390,
  })
  page.setDefaultTimeout(8000)
  const result = { width, route: spec.route }
  results.push(result)
  try {
    await page.addInitScript(() => {
      window.__spqShifts = []
      new PerformanceObserver(list => {
        for (const entry of list.getEntries()) window.__spqShifts.push({ time: entry.startTime, value: entry.value, recent: entry.hadRecentInput })
      }).observe({ type: 'layout-shift', buffered: true })
    })
    if (width === 375) {
      await page.route('**/spaq/media/**', async route => {
        await new Promise(resolve => setTimeout(resolve, 260))
        await route.continue()
      })
    }
    const response = await page.goto(spec.route, { waitUntil: 'networkidle', timeout: 30000 })
    assert.equal(response.status(), 200)
    await page.evaluate(() => document.fonts.ready)
    const h1 = (await page.locator('main h1').first().textContent())?.trim() || ''
    assert.ok(h1.length > 0, 'page H1 is missing')
    result.h1 = h1
    await expect(page.locator('footer.spq-footer')).toBeVisible()
    await page.locator(spec.wait).first().waitFor()
    if (spec.route.startsWith('/search')) await page.locator('.spq-search-results li').first().waitFor({ timeout: 15000 })

    const action = page.locator('main').locator(spec.action).filter({ visible: true }).first()
    await action.waitFor()
    await expect(action).toBeEnabled()
    result.action = ((await action.getAttribute('aria-label')) || await action.innerText()).trim().replace(/\s+/g, ' ').slice(0, 55)
    await action.evaluate(element => element.scrollIntoView({ block: 'center', behavior: 'instant' }))
    await action.focus()
    await expect(action).toBeFocused()
    await action.click({ trial: true })
    await page.waitForTimeout(120)
    await expect(action).toBeFocused()

    const metrics = await page.evaluate(() => {
      const selectors = ['.spq-header-inner', 'main', '.spq-footer-inner', 'main .spq-container']
      const outside = selectors.flatMap(selector => [...document.querySelectorAll(selector)].map(element => {
        const rect = element.getBoundingClientRect()
        return { selector, left: Math.round(rect.left), right: Math.round(rect.right) }
      })).filter(rect => rect.left < -1 || rect.right > innerWidth + 1)
      return {
        overflow: document.documentElement.scrollWidth - innerWidth,
        outside,
        visibleText: (document.querySelector('main')?.innerText || '').trim().length,
      }
    })
    result.overflow = metrics.overflow
    result.outside = metrics.outside
    assert.ok(metrics.overflow <= 1, 'horizontal overflow ' + metrics.overflow)
    assert.equal(metrics.outside.length, 0, 'layout block extends past viewport: ' + JSON.stringify(metrics.outside))
    assert.ok(metrics.visibleText > 0, 'main content is empty')

    // Keyboard focus should use a visible indicator on the first focusable control.
    await page.evaluate(() => {
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
      window.scrollTo(0, 0)
    })
    await page.keyboard.press('Tab')
    const focus = await page.evaluate(() => {
      const element = document.activeElement
      if (!(element instanceof HTMLElement)) return null
      const style = getComputedStyle(element)
      const rect = element.getBoundingClientRect()
      return {
        tag: element.tagName,
        label: (element.getAttribute('aria-label') || element.textContent || '').trim().slice(0, 40),
        visible: rect.width > 0 && rect.height > 0 && rect.right > 0 && rect.left < innerWidth && rect.bottom > 0 && rect.top < innerHeight,
        outline: `${style.outlineStyle} ${style.outlineWidth}`,
        shadow: style.boxShadow,
      }
    })
    assert.ok(focus?.visible, 'first tab stop is not visible')
    assert.ok(focus.outline !== 'none 0px' || focus.shadow !== 'none', 'first tab stop has no visible focus style: ' + JSON.stringify(focus))
    result.firstTab = focus

    if (width <= 390 && spec.route === '/') {
      assert.equal(await page.locator('.spq-nav').isVisible(), false)
      assert.equal(await page.locator('.spq-menu-button').isVisible(), true)
      await page.locator('.spq-menu-button').click()
      await page.locator('#spq-mobile-nav .spq-mobile-panel').waitFor({ state: 'visible' })
      assert.equal(await page.locator('.spq-mobile-link').count(), 5)
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 1)
      await page.locator('.spq-mobile-panel button[aria-label="关闭导航"]').click()
      await expect(page.locator('#spq-mobile-nav')).toHaveCount(0)
    }
    if (width >= 1440 && spec.route === '/') {
      assert.equal(await page.locator('.spq-nav').isVisible(), true)
      assert.equal(await page.locator('.spq-menu-button').isVisible(), false)
    }
    if (width === 390 && spec.route === '/products/category/food-safety') {
      const subcategory = page.locator('.spq-subcategory-tabs button').nth(1)
      await subcategory.click()
      await page.waitForFunction(() => document.querySelector('.spq-result-count strong')?.textContent === '7')
      await expect(page.locator('.spq-product-card')).toHaveCount(7)
    }
    if (width === 390 && spec.route === '/news') {
      await page.locator('.spq-pagination button[aria-label="第 2 页"]').click()
      await page.waitForFunction(() => document.querySelector('.spq-pagination button[aria-current="page"]')?.getAttribute('aria-label') === '第 2 页')
      await expect(page.locator('.spq-news-row')).toHaveCount(10)
    }
    if (width === 390 && spec.route === '/cases') {
      await page.locator('.spq-group-tabs a[href="/cases?group=aquaculture"]').click()
      await page.waitForFunction(() => document.querySelector('.spq-result-count strong')?.textContent === '2')
      await expect(page.locator('.spq-case-card')).toHaveCount(2)
    }
    if (width === 390 && spec.route === '/contact') {
      await action.click()
      await page.locator('.spq-field-error').first().waitFor()
      assert.equal(await page.locator('.spq-field-error').count(), 4)
    }
    await page.waitForTimeout(100)
    const shifts = await page.evaluate(() => window.__spqShifts)
    let start = -Infinity
    let last = -Infinity
    let sum = 0
    let cls = 0
    for (const shift of shifts.filter(entry => !entry.recent)) {
      if (shift.time - last >= 1000 || shift.time - start >= 5000) {
        sum = 0
        start = shift.time
      }
      last = shift.time
      sum += shift.value
      cls = Math.max(cls, sum)
    }
    result.cls = cls
    assert.ok(cls <= 0.1, 'unexpected CLS ' + cls)
    result.passed = true
  } catch (error) {
    result.error = String(error).slice(0, 500)
    console.log(width, spec.route, result.error)
    errors.push(result)
    await page.screenshot({ path: `${out}/error-${width}-${index}.png` }).catch(() => {})
  } finally {
    await page.close()
  }
}

try {
  for (const width of [390, 320, 375, 768, 1024, 1440, 1920]) {
    await Promise.all(specs.map((spec, index) => check(width, spec, index)))
    console.log(width, results.length, 'cases, failures:', errors.length)
    writeFileSync(`${out}/layout.json`, JSON.stringify(results, null, 2))
  }
} finally {
  await browser.close()
}
assert.equal(errors.length, 0)
assert.equal(results.length, specs.length * 7)
