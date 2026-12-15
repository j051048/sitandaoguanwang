#!/usr/bin/env node
/**
 * Read-only release smoke test for the public site.
 * Usage: SMOKE_BASE_URL=https://... npm run verify:release
 * It never submits an inquiry, writes to the CMS, or calls the admin API.
 */
import { chromium } from '@playwright/test'
import { parseRobots, robotsRootRules } from './robots-policy.mjs'

const base = (process.env.SMOKE_BASE_URL || 'http://127.0.0.1:3400').replace(/\/$/, '')
const officialOrigins = ['https://www.spaq.com.cn', 'https://zhz.flydao.top']
const failures = []
const results = []

function check(name, ok, detail = '') {
  results.push({ name, ok, detail })
  if (!ok) failures.push({ name, detail })
}

async function fetchStatus(path) {
  const response = await fetch(base + path, { redirect: 'follow' })
  return { status: response.status, text: await response.text(), headers: response.headers }
}

async function redirectCheck(path, destination) {
  const response = await fetch(base + path, { redirect: 'manual' })
  const location = response.headers.get('location') || ''
  const expected = new URL(destination, base)
  const actual = location ? new URL(location, base) : null
  const searchMatches = actual && [...expected.searchParams].every(
    ([key, value]) => actual.searchParams.get(key) === value,
  )
  check(
    `legacy redirect ${path} -> ${destination}`,
    [301, 308].includes(response.status) && Boolean(actual) &&
      actual.pathname === expected.pathname && searchMatches,
    `${response.status} ${location}`,
  )
}

async function pageCheck(browser, path, viewport, assertions) {
  console.log('Checking', new URL(base + path).pathname, viewport.width)
  const context = await browser.newContext({ viewport })
  const page = await context.newPage()
  const errors = []
  const inquiries = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('request', request => {
    if (request.url().includes('/api/inquiry')) inquiries.push(request.url())
  })
  const response = await page.goto(base + path, { waitUntil: 'networkidle', timeout: 60000 })
  const status = response?.status() || 0
  check(`${path} ${viewport.width}px returns 200`, status === 200, `status ${status}`)
  await page.locator('img').evaluateAll(images => Promise.all(images.map(image => {
    image.loading = 'eager'
    return image.decode().catch(() => null)
  })))
  const data = await page.evaluate(() => {
    const images = [...document.querySelectorAll('img')].map(img => ({
      src: img.getAttribute('src') || '',
      complete: img.complete,
      width: img.naturalWidth,
    }))
    return {
      title: document.title,
      h1: document.querySelector('h1')?.textContent?.trim() || '',
      htmlLang: document.documentElement.lang,
      canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href') || '',
      text: document.body.innerText.slice(0, 8000),
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth,
      brokenImages: images.filter(img => img.src && (!img.complete || img.width === 0)),
      links: [...document.querySelectorAll('a[href]')].map(a => a.getAttribute('href')),
    }
  })
  const expectedPath = new URL(base + path).pathname
  check(`${path} canonical matches route`, Boolean(data.canonical) && new URL(data.canonical, base).pathname === expectedPath, data.canonical)
  check(`${path} has a page title`, Boolean(data.title), data.title.slice(0, 80))
  check(`${path} has an H1`, Boolean(data.h1), data.h1)
  check(`${path} has no page error`, errors.length === 0, errors.join(' | '))
  check(`${path} no horizontal overflow`, data.scrollWidth <= data.innerWidth + 1, `${data.scrollWidth}/${data.innerWidth}`)
  check(`${path} has no broken content images`, data.brokenImages.length === 0, data.brokenImages.map(i => i.src).join(' | '))
  check(`${path} has no unexpected inquiry request`, inquiries.length === 0, inquiries.join(' | '))
  if (assertions) await assertions({ page, data, check, status, context })
  await context.close()
  return data
}

const browser = await chromium.launch({
  headless: true,
  channel: process.env.SMOKE_BROWSER_CHANNEL || undefined,
  proxy: process.env.SMOKE_PROXY ? { server: process.env.SMOKE_PROXY } : undefined,
})
try {
  if (process.env.SMOKE_STATIC !== 'true') {
    const health = await fetchStatus('/api/health')
    let version = ''
    try {
      version = health.status === 200 ? JSON.parse(health.text).version : ''
    } catch {
      version = ''
    }
    const expected = process.env.SMOKE_COMMIT?.slice(0, 12)
    check('published build has a traceable revision', /^[0-9a-f]{7,12}$/i.test(version) && (!expected || expected === version), version)
  }

  // Home, carousel and interactive showcases.
  await pageCheck(browser, '/', { width: 1440, height: 900 }, async ({ page, data }) => {
    check('home names the company in its H1', data.h1.includes('厦门斯坦道科学仪器股份有限公司'), data.h1)
    check('home has five hero slides', await page.locator('.spq-hero-slide').count() === 5)
    const activeDot = '.spq-hero-dots button.is-active'
    const before = await page.locator(activeDot).getAttribute('aria-label')
    await page.locator('.spq-hero-arrow--next').click()
    await page.waitForFunction(previous => document.querySelector('.spq-hero-dots button.is-active')?.getAttribute('aria-label') !== previous, before)
    check('hero next arrow changes the active slide', await page.locator(activeDot).getAttribute('aria-label') !== before)
    check('hero has a manually selectable dot', await page.locator('.spq-hero-dots button').first().getAttribute('aria-selected') !== null)
    check('home product tabs expose five categories', await page.locator('.spq-cat-tabs button').count() === 5)
    const productTab = page.locator('.spq-cat-tabs button').nth(1)
    await productTab.click()
    check('home product tab switches category', await productTab.getAttribute('aria-selected') === 'true')
    check('home product tab shows four products', await page.locator('.spq-product-showcase .spq-product-card').count() === 4)
    check('home product tab links to its category', (await page.locator('.spq-showcase-foot a').getAttribute('href')) === '/products/category/in-situ')
    const caseTab = page.locator('.spq-case-tabs button').nth(1)
    await caseTab.click()
    check('home case tab switches group', await caseTab.getAttribute('aria-selected') === 'true')
    check('home case tab shows aquaculture cases', await page.locator('.spq-case-cards .spq-case-card').count() === 2)
    check('home news lists eight rows', await page.locator('.spq-news-rows li').count() === 8)
    check('home news feature link is present', await page.locator('.spq-home-news-feature-link').count() === 1)
    const productLink = page.locator('.spq-product-showcase .spq-product-card').first()
    const productHref = await productLink.getAttribute('href')
    await Promise.all([page.waitForURL('**' + productHref), productLink.click()])
    check('home product card reaches product detail', new URL(page.url()).pathname === productHref, page.url())
    check('product detail has an H1', (await page.locator('h1').first().innerText()).length > 0)
  })

  // Mobile menu and hero layout.
  await pageCheck(browser, '/', { width: 390, height: 844 }, async ({ page }) => {
    check('mobile menu button is visible', await page.locator('.spq-menu-button').isVisible())
    check('desktop navigation is hidden on mobile', !(await page.locator('.spq-nav').isVisible()))
    check('mobile hero uses the mobile picture source', await page.locator('.spq-hero-slide.is-active source').getAttribute('srcset') !== null)
    await page.locator('.spq-menu-button').click()
    await page.locator('#spq-mobile-nav .spq-mobile-panel').waitFor({ state: 'visible' })
    check('mobile menu lists five primary links', await page.locator('.spq-mobile-link').count() === 5)
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    check('mobile menu does not cause horizontal overflow', overflow <= 1, String(overflow))
    await Promise.all([
      page.waitForURL('**/products'),
      page.locator('.spq-mobile-link', { hasText: '产品中心' }).click(),
    ])
    check('mobile menu navigates and closes', await page.locator('#spq-mobile-nav').count() === 0)
  })

  // Product index, category filters and detail.
  await pageCheck(browser, '/products', { width: 1440, height: 900 }, async ({ page }) => {
    check('product index exposes five category tabs', await page.locator('.spq-list-tabs a').count() === 5)
    check('product index starts with the walk category', await page.locator('.spq-product-card:visible').count() === 1)
    check('product index count matches cards', (await page.locator('.spq-result-count strong').innerText()) === '1')
    const categoryLink = page.locator('.spq-list-tabs a[href="/products/category/food-safety"]')
    await Promise.all([page.waitForURL('**/products/category/food-safety'), categoryLink.click()])
    await page.getByRole('heading', { name: '食品安全检测仪器', level: 1 }).waitFor()
    await page.waitForFunction(() => [...document.querySelectorAll('.spq-result-count strong')]
      .some(node => node.textContent === '17'))
    check('category page shows all food-safety products', await page.locator('.spq-product-card:visible').count() === 17)
  })

  await pageCheck(browser, '/products/category/food-safety', { width: 1440, height: 900 }, async ({ page }) => {
    check('food-safety has five subcategory buttons', await page.locator('.spq-subcategory-tabs button').count() === 5)
    const subcategory = page.locator('.spq-subcategory-tabs button').nth(1)
    await subcategory.click()
    await page.waitForFunction(() => document.querySelector('.spq-result-count strong')?.textContent === '7')
    check('food-safety subcategory filters to seven products', await page.locator('.spq-product-card').count() === 7)
    check('food-safety subcategory is pressed', await subcategory.getAttribute('aria-pressed') === 'true')
    await page.locator('.spq-subcategory-tabs button').first().click()
    await page.waitForFunction(() => document.querySelector('.spq-result-count strong')?.textContent === '17')
    check('food-safety all-series restores seventeen products', await page.locator('.spq-product-card').count() === 17)
    const firstProduct = page.locator('.spq-product-card').first()
    const href = await firstProduct.getAttribute('href')
    await Promise.all([page.waitForURL('**' + href), firstProduct.click()])
    check('product card reaches the product detail', new URL(page.url()).pathname === href, page.url())
  })

  await pageCheck(browser, '/products/422', { width: 1440, height: 900 }, async ({ page, data }) => {
    check('product 422 detail names the analyzer', data.h1.includes('走航式（实验室）海水营养盐自动分析仪'), data.h1)
    check('product detail has a gallery', await page.locator('.spq-product-detail').count() === 1)
    check('product detail offers a primary inquiry action', await page.locator('.spq-product-actions a[href="/contact"]').count() >= 1)
    check('product detail has a back-to-solutions action', await page.locator('.spq-product-actions a[href="/solutions"]').count() >= 1)
    check('product detail lists related products', await page.locator('.spq-related .spq-product-card').count() <= 3)
  })

  // Solutions, cases and news.
  await pageCheck(browser, '/solutions', { width: 1440, height: 900 }, async ({ page }) => {
    check('solutions page lists twenty solutions', await page.locator('.spq-solution-card').count() === 20)
    const first = page.locator('.spq-solution-card').first()
    const href = await first.getAttribute('href')
    await Promise.all([page.waitForURL('**' + href), first.click()])
    check('solution card reaches solution detail', new URL(page.url()).pathname === href, page.url())
    check('solution detail has an H1', (await page.locator('h1').first().innerText()).length > 0)
  })

  await pageCheck(browser, '/cases', { width: 1440, height: 900 }, async ({ page }) => {
    check('cases page lists thirty-two cases', await page.locator('.spq-case-card').count() === 32)
    check('cases page count matches cards', (await page.locator('.spq-result-count strong').innerText()) === '32')
    const aquaculture = page.locator('.spq-group-tabs a[href="/cases?group=aquaculture"]')
    await aquaculture.click()
    await page.waitForFunction(() => document.querySelector('.spq-result-count strong')?.textContent === '2')
    check('case group filter updates the URL', new URL(page.url()).search === '?group=aquaculture', page.url())
    check('case group filter shows two cases', await page.locator('.spq-case-card').count() === 2)
    const first = page.locator('.spq-case-card').first()
    const href = await first.getAttribute('href')
    await Promise.all([page.waitForURL('**' + href), first.click()])
    check('case card reaches case detail', new URL(page.url()).pathname === href, page.url())
    check('case detail has an H1', (await page.locator('h1').first().innerText()).length > 0)
  })

  await pageCheck(browser, '/news', { width: 1440, height: 900 }, async ({ page }) => {
    check('news page lists ten rows on page one', await page.locator('.spq-news-row').count() === 10)
    check('news page count matches archive', (await page.locator('.spq-result-count strong').innerText()) === '37')
    check('news pagination has four pages', await page.locator('.spq-pagination button[aria-label^="第 "]').count() === 4)
    await page.locator('.spq-pagination button[aria-label="第 2 页"]').click()
    await page.waitForFunction(() => document.querySelector('.spq-pagination button[aria-current="page"]')?.getAttribute('aria-label') === '第 2 页')
    check('news page two keeps ten rows', await page.locator('.spq-news-row').count() === 10)
    await page.locator('.spq-pagination button[aria-label="下一页"]').click()
    await page.waitForFunction(() => document.querySelector('.spq-pagination button[aria-current="page"]')?.getAttribute('aria-label') === '第 3 页')
    check('news next page reaches page three', await page.locator('.spq-news-row').count() === 10)
    const first = page.locator('.spq-news-row h2 a').first()
    const href = await first.getAttribute('href')
    await Promise.all([page.waitForURL('**' + href), first.click()])
    check('news row reaches news detail', new URL(page.url()).pathname === href, page.url())
    check('news detail has an H1', (await page.locator('h1').first().innerText()).length > 0)
  })

  // Search (index is a static public resource).
  await pageCheck(browser, '/search', { width: 1440, height: 900 }, async ({ page }) => {
    await page.locator('.spq-keyword-list a').first().waitFor({ timeout: 15000 })
    check('search landing shows keyword suggestions', await page.locator('.spq-keyword-list a').count() >= 1)
  })
  await pageCheck(browser, '/search?q=' + encodeURIComponent('浮标'), { width: 1440, height: 900 }, async ({ page }) => {
    await page.locator('.spq-search-results li').first().waitFor({ timeout: 15000 })
    check('search returns results for a keyword', await page.locator('.spq-search-results li').count() > 0)
    check('search shows a type tag on results', await page.locator('.spq-search-results .spq-type-tag').count() > 0)
    const firstLink = page.locator('.spq-search-results a').first()
    const href = await firstLink.getAttribute('href')
    await Promise.all([page.waitForURL('**' + href), firstLink.click()])
    check('search result navigates to its target', new URL(page.url()).pathname === href, page.url())
  })
  await pageCheck(browser, '/search?q=' + encodeURIComponent('不存在的关键词xyz'), { width: 1440, height: 900 }, async ({ page }) => {
    await page.locator('.spq-search-empty').waitFor({ timeout: 15000 })
    check('search shows an empty state', (await page.locator('.spq-search-empty').innerText()).includes('未找到'))
  })

  // About, legal and static pages.
  await pageCheck(browser, '/about', { width: 1440, height: 900 }, async ({ page, data }) => {
    check('about page has its H1', data.h1 === '公司简介', data.h1)
    check('about aside lists four sections', await page.locator('.spq-about-aside nav a').count() === 4)
    check('about current section is marked', await page.locator('.spq-about-aside nav a[aria-current="page"]').count() === 1)
    await Promise.all([
      page.waitForURL('**/about/history'),
      page.locator('.spq-about-aside nav a', { hasText: '发展历程' }).click(),
    ])
    const historyHeading = page.getByRole('heading', { name: '发展历程', level: 1 })
    await historyHeading.waitFor()
    check('about navigation switches section', await historyHeading.isVisible())
  })
  await pageCheck(browser, '/about/services', { width: 1440, height: 900 }, async ({ data }) => {
    check('services page names the section', data.h1 === '服务与技术', data.h1)
  })
  await pageCheck(browser, '/about/honors', { width: 1440, height: 900 }, async ({ data }) => {
    check('honors page names the section', data.h1 === '荣誉资质', data.h1)
  })
  await pageCheck(browser, '/sitemap', { width: 1440, height: 900 }, async ({ page, data }) => {
    check('HTML sitemap has a hidden H1', data.h1 === '网站地图', data.h1)
    check('HTML sitemap has six sections', await page.locator('.spq-sitemap-card').count() === 6)
    check('HTML sitemap links all news', await page.locator('.spq-sitemap-card a[href^="/news/"]').count() === 37)
  })
  await pageCheck(browser, '/materials', { width: 1440, height: 900 }, async ({ page, data }) => {
    check('materials page names the section', data.h1 === '资料下载', data.h1)
    check('materials page has a documentation card', await page.locator('.spq-doc-card').count() >= 1)
    check('materials page has a downloadable file', await page.locator('.spq-doc-card-actions a[download]').count() >= 1)
    check('materials page links iSEA to its product page', await page.locator('.spq-doc-card a[href="/products/422"]').count() >= 1)
    check('materials page links its material images', await page.locator('.spq-material-gallery img').count() >= 1)
  })
  await pageCheck(browser, '/contact', { width: 1440, height: 900 }, async ({ page, data }) => {
    check('contact page exposes contact information', data.text.includes('全国热线') && data.text.includes('销售热线'))
    check('contact page has the form', await page.locator('form.spq-form').count() === 1)
    check('contact page shows company address', data.text.includes('公司地址'))
    check('contact page links privacy statement', await page.locator('form.spq-form a[href="/privacy"]').count() === 1)
    await page.locator('form.spq-form button[type="submit"]').click()
    await page.locator('.spq-field-error').first().waitFor()
    check('empty contact submission shows validation errors', await page.locator('.spq-field-error').count() === 4)
    check('contact page has a hotline call link', await page.locator('.spq-contact-info a[href^="tel:"]').count() >= 1)
  })
  for (const path of ['/legal', '/privacy', '/links']) {
    await pageCheck(browser, path, { width: 1440, height: 900 }, async ({ data }) => {
      check(`${path} renders content`, data.text.length > 100)
    })
  }

  // Legacy redirects and release surface.
  await redirectCheck('/Water/list.aspx', '/products/category/walk')
  await redirectCheck('/FoodSafety/list.aspx', '/products/category/food-safety')
  await redirectCheck('/Water/info.aspx?itemid=422', '/products/422')
  await redirectCheck('/solutions/info.aspx?itemid=338&lcid=48', '/solutions/338')
  await redirectCheck('/caseshowcase/info.aspx?itemid=200&lcid=45', '/cases/200')
  await redirectCheck('/companynews/info.aspx?itemid=436', '/news/436')
  await redirectCheck('/caseshowcase/list.aspx?lcid=45', '/cases?group=ocean')
  await redirectCheck('/en', '/')
  await redirectCheck('/en/products', '/')
  await redirectCheck('/support/school-kitchen', '/about/services')
  await redirectCheck('/solutions/school-food-safety', '/solutions')
  await redirectCheck('/terms', '/legal')
  await redirectCheck('/compare', '/products')

  const homeResponse = await fetch(base + '/')
  check('security header nosniff', homeResponse.headers.get('x-content-type-options') === 'nosniff', homeResponse.headers.get('x-content-type-options') || '')
  check('security header frame options', homeResponse.headers.get('x-frame-options') === 'SAMEORIGIN', homeResponse.headers.get('x-frame-options') || '')
  check('security header referrer policy', Boolean(homeResponse.headers.get('referrer-policy')), homeResponse.headers.get('referrer-policy') || '')
  const indexable = process.env.SMOKE_EXPECT_INDEXABLE !== 'false'
  const robotsTag = homeResponse.headers.get('x-robots-tag') || ''
  check('X-Robots-Tag matches indexable mode', indexable ? !/noindex/i.test(robotsTag) : /noindex/i.test(robotsTag), robotsTag)
  for (const [asset, expected] of [
    ['/spaq/brand/favicon-64.png', 'public, max-age=31536000, immutable'],
    ['/spaq/media/209cdda27fa299.webp', 'public, max-age=31536000, immutable'],
  ]) {
    const assetResponse = await fetch(base + asset)
    check(`static asset ${asset} is cacheable`, assetResponse.status === 200 && assetResponse.headers.get('cache-control') === expected,
      `${assetResponse.status} ${assetResponse.headers.get('cache-control') || ''}`)
    await assetResponse.body?.cancel()
  }

  const sitemap = await fetchStatus('/sitemap.xml')
  check('sitemap returns 200', sitemap.status === 200, `status ${sitemap.status}`)
  check('sitemap is XML', (sitemap.headers.get('content-type') || '').includes('xml'), sitemap.headers.get('content-type') || '')
  const entries = Array.from(sitemap.text.matchAll(/<loc>([^<]+)<\/loc>/g), m => new URL(m[1]))
  check('sitemap has all 115 public URLs', entries.length === 115, String(entries.length))
  for (const required of [
    '/products', '/products/category/food-safety', '/products/422', '/solutions', '/solutions/338',
    '/cases', '/news', '/news/436', '/about', '/about/history', '/about/honors', '/about/services',
    '/contact', '/materials', '/legal', '/privacy', '/links', '/sitemap',
  ]) {
    check(`sitemap includes ${required}`, entries.some(entry => entry.pathname === required))
  }
  check('sitemap excludes search and case detail routes', entries.every(entry => entry.pathname !== '/search' && !entry.pathname.startsWith('/cases/')))

  const robots = await fetchStatus('/robots.txt')
  check('robots.txt returns 200', robots.status === 200, `status ${robots.status}`)
  const rules = robotsRootRules(robots.text)
  const { allowed } = parseRobots(robots.text)
  const official = officialOrigins.find(origin => new URL(base).origin === origin || process.env.NEXT_PUBLIC_SITE_URL === origin)
  if (indexable && official) {
    check('sitemap uses only official URLs', entries.length > 0 && entries.every(entry => entry.origin === official))
    check('robots names official sitemap', robots.text.includes('Sitemap: ' + official + '/sitemap.xml'))
    for (const bot of ['Baiduspider', 'Bytespider', 'KimiBot', 'OAI-SearchBot', 'Claude-SearchBot', 'Bingbot', 'Googlebot']) {
      const denied = entries.filter(entry => !allowed(bot, entry.pathname))
      check(`${bot} permits public sitemap paths`, !denied.length && entries.length > 0, `${denied.length} blocked of ${entries.length}`)
      check(`${bot} excludes internal routes`, ['/admin', '/api/inquiry', '/preview/products/1', '/search', '/compare'].every(path => !allowed(bot, path)))
    }
    for (const bot of ['GPTBot', 'ClaudeBot', 'CCBot', 'Google-Extended']) {
      check(`${bot} training opt-out`, entries.every(entry => !allowed(bot, entry.pathname)))
    }
  }
  if (indexable) {
    check('robots default group allows public pages', rules.hasDefault && !rules.defaultBlocked, JSON.stringify(rules))
    for (const path of ['/admin', '/api/inquiry', '/preview/products/1', '/search']) {
      check(`robots excludes ${path}`, !allowed('SomeSearchBot', path))
    }
  } else {
    check('robots default group blocks all paths in preview', rules.hasDefault && rules.defaultBlocked, JSON.stringify(rules))
  }
  if (rules.namedBlocks.length) console.warn('Specific crawlers blocked at root: ' + rules.namedBlocks.join(', '))
  check('robots.txt points to sitemap', robots.text.includes('Sitemap:'), robots.text.slice(0, 300))
} finally {
  await browser.close()
}

for (const row of results) console.log(`${row.ok ? 'PASS' : 'FAIL'}  ${row.name}${row.detail ? ` — ${row.detail}` : ''}`)
console.log(`\n${results.length - failures.length}/${results.length} passed`)
if (failures.length) {
  console.error(`\n${failures.length} release check(s) failed.`)
  process.exitCode = 1
}
