import { chromium } from '@playwright/test'
import sharp from 'sharp'
import { writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'

const out = process.argv[2] || '.local'
const baseURL = process.env.PLAYWRIGHT_BASE_URL
assert.equal(new URL(baseURL).hostname, '127.0.0.1')
const browser = await chromium.launch({ channel: process.env.SMOKE_BROWSER_CHANNEL })
const report = []
try {
  for (const width of [390, 1440]) for (const dpr of [1, 2]) {
    for (const route of ['/', '/products', '/products/422']) {
      const page = await browser.newPage({ baseURL, viewport: { width, height: 900 }, deviceScaleFactor: dpr })
      const files = new Map()
      page.on('response', response => {
        if (response.request().resourceType() === 'image') files.set(response.url(), response.headers())
      })
      await page.goto(route)
      const key = [width, dpr, route === '/' ? 'home' : route.replaceAll('/', '-').slice(1)].join('-')
      await page.locator('header .brand img').first().waitFor({ timeout: 7000 })
      if (route === '/products') await page.locator('.product-grid img').first().waitFor({ timeout: 7000 })
      if (route === '/products/422') await page.locator('.product-detail-image img').first().waitFor({ timeout: 7000 })
      // Capture the actual first viewport after its eager and visible lazy images have decoded.
      await page.evaluate(() => Promise.all([...document.images].filter(img => {
        const rect = img.getBoundingClientRect()
        return rect.width && rect.bottom > 0 && rect.top < innerHeight
      }).map(img => img.decode().catch(() => null))))
      await page.screenshot({ path: out + '/' + key + '.png' })
      await page.waitForTimeout(250)
      const rows = await page.evaluate(() => Array.from(document.images)
        .filter(image => image.currentSrc && image.getBoundingClientRect().width && image.getBoundingClientRect().bottom > 0 && image.getBoundingClientRect().top < innerHeight)
        .map(image => ({
          src: image.currentSrc,
          width: Math.round(image.getBoundingClientRect().width),
          loaded: image.naturalWidth > 0,
          loading: image.loading,
          priority: image.fetchPriority,
          bytes: performance.getEntriesByName(image.currentSrc)[0]?.encodedBodySize,
        })))
      assert.ok(rows.length, 'expected visible images on ' + route)
      for (const row of rows) {
        assert.ok(row.loaded, row.src)
        assert.ok(!row.src.includes('/original/'), row.src)
        assert.ok(!/\/images\/|zhz-tech|flydao/i.test(row.src), row.src)
        row.cache = files.get(row.src)?.['cache-control']
        if (row.src.startsWith(baseURL + '/spaq/')) {
          assert.match(row.cache || '', /immutable/, row.src)
          assert.ok(row.bytes > 0, row.src)
        }
        if (row.src.startsWith(baseURL)) {
          const { width: widthPx, height: heightPx, format, hasAlpha } = await sharp(await (await page.request.get(row.src)).body()).metadata()
          Object.assign(row, { widthPx, heightPx, format, hasAlpha, src: row.src.slice(baseURL.length) })
        }
      }
      assert.ok(![...files.keys()].some(url => url.includes('/original/')), 'private original route requested')
      if (process.env.SELF_HOSTED_IMAGES === '1' && route === '/') {
        assert.notEqual(await page.locator('.hero-image').getAttribute('loading'), 'lazy')
        assert.ok(await page.locator('img[loading=lazy]').count(), 'expected lazy content images below the fold')
        assert.ok(await page.locator('link[rel=preload][as=image]').count() || await page.evaluate(() =>
          performance.getEntriesByType('resource').some(entry => entry.initiatorType === 'link' && entry.name === document.querySelector('.hero-image')?.currentSrc)))
      }
      report.push({ key, rows })
      console.log(key, rows.reduce((total, row) => total + (row.bytes || 0), 0))
      writeFileSync(out + '/images.json', JSON.stringify(report, null, 2))
      await page.close()
    }
  }
  const failure = await browser.newPage({ baseURL, viewport: { width: 1440, height: 900 } })
  await failure.route('**/_next/image**', async route => {
    await new Promise(resolve => setTimeout(resolve, 300))
    await route.abort()
  })
  await failure.route('**/spaq/**', async route => {
    await new Promise(resolve => setTimeout(resolve, 300))
    await route.abort()
  })
  await failure.route('**/api/media/**', async route => {
    await new Promise(resolve => setTimeout(resolve, 300))
    await route.abort()
  })
  await failure.goto('/products')
  await failure.locator('.product-grid .product-image-placeholder').nth(1).waitFor({ timeout: 7000 })
  assert.ok(await failure.locator('.product-grid .product-image-placeholder').count() >= 2)
  await failure.locator('.product-grid a').first().click({ trial: true })
  console.log('PASS slow failed image fallback and card interaction')
} finally {
  await browser.close()
}
