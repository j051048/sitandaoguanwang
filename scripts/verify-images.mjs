import { chromium } from '@playwright/test'
import sharp from 'sharp'
import { writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'

const out = process.argv[2] || '.local'
const baseURL = process.env.PLAYWRIGHT_BASE_URL
assert.equal(new URL(baseURL).hostname, '127.0.0.1')
const browser = await chromium.launch({ channel: process.env.SMOKE_BROWSER_CHANNEL })
const report = []
const routes = ['/', '/products', '/products/category/food-safety', '/products/422']
const inViewport = () => Array.from(document.images).filter(img => {
  const rect = img.getBoundingClientRect()
  const style = getComputedStyle(img)
  return rect.width > 0 && rect.height > 0 && rect.right > 0 && rect.left < innerWidth &&
    rect.bottom > 0 && rect.top < innerHeight && style.visibility !== 'hidden' && style.display !== 'none'
})

try {
  for (const width of [390, 1440]) for (const dpr of [1, 2]) {
    for (const route of routes) {
      const page = await browser.newPage({ baseURL, viewport: { width, height: 900 }, deviceScaleFactor: dpr })
      const files = new Map()
      page.on('response', response => {
        if (response.request().resourceType() === 'image') files.set(response.url(), response.headers())
      })
      await page.goto(route, { waitUntil: 'networkidle' })
      const key = [width, dpr, route.split('/').filter(Boolean).pop() || 'home'].join('-')
      await page.locator('header .spq-logo img').first().waitFor({ timeout: 7000 })
      if (route === '/products') await page.locator('.spq-product-card img').first().waitFor({ timeout: 7000 })
      if (route === '/products/category/food-safety') await page.locator('.spq-subcategory-tabs button').first().waitFor({ timeout: 7000 })
      // Capture the actual first viewport after its lazy images have decoded.
      await page.evaluate(`Promise.all((${inViewport.toString()})().map(img => img.decode().catch(() => null)))`)
      await page.screenshot({ path: `${out}/${key}.png` })
      await page.waitForTimeout(520)
      const rows = await page.evaluate(`(${inViewport.toString()})().map(img => ({
        src: img.currentSrc,
        width: Math.round(img.getBoundingClientRect().width),
        loaded: img.naturalWidth > 0,
        loading: img.loading,
        priority: img.fetchPriority,
        bytes: performance.getEntriesByName(img.currentSrc)[0]?.encodedBodySize,
      }))`)
      for (const row of rows) {
        assert.ok(row.loaded && !row.src.includes('/original/'), row.src)
        row.cache = files.get(row.src)?.['cache-control']
        if (row.src.startsWith(baseURL + '/spaq/')) {
          assert.match(row.cache || '', /immutable/, row.src)
          assert.ok(row.bytes > 0, `missing transferred bytes for ${row.src}`)
        }
        if (row.src.startsWith(baseURL)) {
          const { width: widthPx, height: heightPx, format } = await sharp(await (await page.request.get(row.src)).body()).metadata()
          assert.ok(widthPx > 0 && heightPx > 0, row.src)
          Object.assign(row, { widthPx, heightPx, format, src: row.src.slice(baseURL.length) })
        }
      }
      assert.ok(rows.length && ![...files.keys()].some(url => url.includes('/original/')))
      if (route === '/') {
        const heroImage = page.locator('.spq-hero-slide.is-active img')
        assert.notEqual(await heroImage.getAttribute('loading'), 'lazy')
        assert.equal(await heroImage.getAttribute('fetchpriority'), 'high')
        assert.ok(await page.locator('img[loading=lazy]').count() > 0)
        assert.ok(rows.every(row => row.src.startsWith('/spaq/')), 'home viewport images should be self-hosted static assets')
      }
      report.push({ key, rows })
      console.log(key, rows.reduce((total, row) => total + (row.bytes || 0), 0))
      writeFileSync(`${out}/images.json`, JSON.stringify(report, null, 2))
      await page.close()
    }
  }

  const failure = await browser.newPage({ baseURL, viewport: { width: 1440, height: 900 } })
  await failure.route('**/spaq/media/**', async route => {
    await new Promise(resolve => setTimeout(resolve, 300))
    await route.abort()
  })
  await failure.goto('/products')
  await failure.locator('.spq-product-card').first().waitFor({ timeout: 7000 })
  assert.ok(await failure.locator('.spq-product-card').count() >= 1)
  assert.ok((await failure.locator('main h1').innerText()).trim().length > 0)
  const target = await failure.locator('.spq-product-card').first().getAttribute('href')
  await failure.locator('.spq-product-card').first().click({ trial: true })
  await failure.locator('.spq-product-card').first().click()
  await failure.waitForURL('**' + target)
  await failure.locator('main h1:visible').first().waitFor()
  assert.ok((await failure.locator('main h1:visible').innerText()).trim().length > 0)
  console.log('PASS failed image responses do not block product listing or card navigation')
} finally {
  await browser.close()
}
