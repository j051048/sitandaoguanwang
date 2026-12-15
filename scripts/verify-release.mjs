#!/usr/bin/env node
/**
 * Read-only release smoke test for the public site.
 * Usage: SMOKE_BASE_URL=https://... npm run verify:release
 * It never submits an inquiry, writes to the CMS, or calls the admin API.
 */
import { chromium } from '@playwright/test'
import { parseRobots, robotsRootRules } from './robots-policy.mjs'

const base = (process.env.SMOKE_BASE_URL || 'http://127.0.0.1:3400').replace(/\/$/, '')
const failures = []
const results = []

function check(name, ok, detail = '') {
  results.push({ name, ok, detail })
  if (!ok) failures.push({ name, detail })
}

async function fetchStatus(path) {
  const response = await fetch(base + path, { redirect: 'follow' })
  return { status: response.status, text: await response.text() }
}

async function redirectOf(path) {
  const response = await fetch(base + path, { redirect: 'manual' })
  return { status: response.status, location: response.headers.get('location') || '' }
}

async function pageCheck(browser, path, viewport, assertions) {
  console.log('Checking', new URL(base + path).pathname, viewport.width)
  const context = await browser.newContext({ viewport })
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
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
      currentSrc: img.currentSrc || '',
      complete: img.complete,
      width: img.naturalWidth,
    }))
    return {
      title: document.title,
      h1: document.querySelector('h1')?.textContent?.trim() || '',
      htmlLang: document.documentElement.lang,
      canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href') || '',
      alternates: [...document.querySelectorAll('link[rel="alternate"][hreflang]')].map(link => ({
        lang: link.getAttribute('hreflang'),
        href: link.getAttribute('href'),
      })),
      text: document.body.innerText.slice(0, 6000),
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth,
      brokenImages: images.filter(img => img.src && (!img.complete || img.width === 0)),
      legacyImages: images.filter(img => /\/images\/|zhz-tech|flydao/i.test(img.src + ' ' + img.currentSrc)),
      links: [...document.querySelectorAll('a[href]')].map(a => a.getAttribute('href')),
      headings: [...document.querySelectorAll('h1, h2')].map(h => h.textContent?.trim() || ''),
    }
  })
  const expectedPath = new URL(base + path).pathname
  check(`${path} canonical matches route`, Boolean(data.canonical) && new URL(data.canonical, base).pathname === expectedPath, data.canonical)
  check(`${path} has a page title`, Boolean(data.title), data.title.slice(0, 80))
  check(`${path} has an H1`, Boolean(data.h1), data.h1)
  check(`${path} has no page error`, errors.length === 0, errors.join(' | '))
  check(`${path} no horizontal overflow`, data.scrollWidth <= data.innerWidth + 1, `${data.scrollWidth}/${data.innerWidth}`)
  check(`${path} has no broken content images`, data.brokenImages.length === 0, data.brokenImages.map(i => i.src).join(' | '))
  check(`${path} has no legacy image paths`, data.legacyImages.length === 0, data.legacyImages.map(i => i.src).join(' | '))
  const retiredLinks = data.links.filter(link => /^\/(?:en\/)?(?:solutions\/school-food-safety|support\/school-kitchen)(?:[/?#]|$)/.test(link))
  check(`${path} links to no retired school routes`, retiredLinks.length === 0, retiredLinks.join(' | '))
  if (assertions) await assertions({ page, data, check, status })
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
    const version = health.status === 200 ? JSON.parse(health.text).version : ''
    const expected = process.env.SMOKE_COMMIT?.slice(0, 12)
    check('published build has a traceable revision', /^[0-9a-f]{7,12}$/i.test(version) && (!expected || expected === version), version)
  }

  await pageCheck(browser, '/', { width: 1440, height: 900 }, async ({ page, data }) => {
    check('home H1 states the company positioning', data.h1.includes('让中国的水更清') && data.h1.includes('海更蓝'), data.h1)
    const navLabels = (await page.locator('.desktop-nav > a').allInnerTexts()).map(text => text.trim())
    check('desktop navigation has the five top-level entries', JSON.stringify(navLabels) === JSON.stringify(['首页', '产品中心', '典型案例', '公司新闻', '关于我们']), navLabels.join(' / '))
    const flagship = page.locator('.home-flagship')
    check('home highlights the flagship product 422', await flagship.count() === 1 && (await flagship.innerText()).includes('走航式（实验室）海水营养盐自动分析仪'))
    check('home flagship links to the product and its material', await flagship.locator('a[href="/products/422"]').count() >= 1 && await flagship.locator('a[href="/spaq/materials/isea-nutrient-analyzer.docx"]').count() === 1)
    const flagshipMedia = await flagship.locator('.home-flagship__media').evaluate(element => {
      const style = getComputedStyle(element)
      const image = element.querySelector('img')
      const box = element.getBoundingClientRect()
      const imageBox = image?.getBoundingClientRect()
      return {
        position: style.position,
        overflow: style.overflow,
        contained: Boolean(imageBox && imageBox.top >= box.top - 1 && imageBox.bottom <= box.bottom + 1 && imageBox.left >= box.left - 1 && imageBox.right <= box.right + 1),
      }
    })
    check('home flagship media stays contained after a direct refresh', flagshipMedia.position === 'relative' && flagshipMedia.overflow === 'hidden' && flagshipMedia.contained, JSON.stringify(flagshipMedia))
    check('home links to the featured solution', data.links.includes('/solutions/338'))
    check('home spotlight targets the ecological warning buoy', await page.locator('.home-campus-spotlight').getAttribute('href') === '/solutions/338')
    const carousel = page.locator('.application-carousel')
    check('home has the featured applications carousel', await carousel.count() === 1)
    const dots = carousel.locator('.application-dot')
    check('home carousel has four slides', await dots.count() === 4, String(await dots.count()))
    check('home carousel starts on the first slide', await carousel.locator('.application-dot[aria-current="true"]').count() === 1)
    const title = page.locator('.application-slide h3')
    const firstSlide = await title.innerText()
    check('home carousel renders a slide heading', Boolean(firstSlide), firstSlide)
    await carousel.locator('.application-next').click()
    await page.waitForFunction(previous => document.querySelector('.application-slide h3')?.textContent !== previous, firstSlide)
    const secondSlide = await title.innerText()
    check('home carousel next button advances the slide', secondSlide !== firstSlide, secondSlide)
    check('home carousel keeps one active indicator', await carousel.locator('.application-dot[aria-current="true"]').count() === 1)
    await carousel.locator('.application-next').press('ArrowLeft')
    await page.waitForFunction(previous => document.querySelector('.application-slide h3')?.textContent === previous, firstSlide)
    check('home carousel arrow key returns to the first slide', await title.innerText() === firstSlide)

    const tabs = page.locator('.product-tab-list [role="tab"]')
    check('home product tabs have two options', await tabs.count() === 2, String(await tabs.count()))
    check('home product tabs render two panels', await page.locator('[role="tabpanel"]').count() === 2)
    check('home product tabs start with the first selected', await tabs.nth(0).getAttribute('aria-selected') === 'true')
    check('home product tabs show products in the active panel', await page.locator('[role="tabpanel"]:not([hidden]) .product-card').count() >= 1)
    await tabs.nth(1).click()
    check('home product tabs switch selection', await tabs.nth(1).getAttribute('aria-selected') === 'true' && await tabs.nth(0).getAttribute('aria-selected') === 'false')
    check('home product tabs expose the second panel', await page.locator('[role="tabpanel"]:not([hidden]) .product-card').count() >= 1 && await page.locator('[role="tabpanel"][hidden]').count() === 1)

    const spotlight = page.locator('.home-campus-spotlight')
    await Promise.all([page.waitForURL('**/solutions/338'), spotlight.click()])
    check('home spotlight reaches the solution page', new URL(page.url()).pathname === '/solutions/338', page.url())
  })

  const enHome = await pageCheck(browser, '/en', { width: 1440, height: 900 }, async ({ data }) => {
    check('English home has English H1', /clearer waters/i.test(data.h1), data.h1)
    check('English home links to English products', data.links.includes('/en/products'))
    const alternatePath = link => { try { return new URL(link.href, base).pathname } catch { return '' } }
    check('English home has language alternates', data.alternates.some(a => a.lang === 'zh-CN' && alternatePath(a) === '/') && data.alternates.some(a => a.lang === 'en' && alternatePath(a) === '/en'))
  })
  check('English home has English lang', enHome.htmlLang === 'en', enHome.htmlLang)

  await pageCheck(browser, '/products', { width: 1440, height: 900 }, async ({ page, data }) => {
    check('product index reports the target catalogue size', data.text.includes('共 28 款产品'), data.text.match(/共 \d+ 款产品/)?.[0] || '')
    check('product index links to the four target categories', ['walk', 'in-situ', 'estuary', 'food-safety'].every(slug => data.links.includes(`/products/category/${slug}`)) && !data.links.includes('/products/category/aquaculture'))
    check('product index offers the products/solutions switch', await page.locator('.catalog-mode-tabs a[href="/products"]').getAttribute('aria-current') === 'page' && await page.locator('.catalog-mode-tabs a[href="/solutions"]').count() === 1)
    check('product index puts product 422 first with a flagship badge', await page.locator('.product-grid .product-card').first().locator('a[href="/products/422"]').count() >= 1 && await page.locator('.product-grid .product-card').first().locator('.product-card-flag').count() === 1)
    check('product index paginates the catalogue', await page.locator('.pagination a').count() >= 3 && data.links.some(href => href === '/products?page=2'))
    check('product index renders a full page of product cards', await page.locator('.product-grid .product-card').count() === 9, String(await page.locator('.product-grid .product-card').count()))
  })

  await pageCheck(browser, '/products/category/food-safety', { width: 1440, height: 900 }, async ({ data }) => {
    check('food-safety category reports 17 products', data.text.includes('共 17 款产品'), data.text.match(/共 \d+ 款产品/)?.[0] || '')
    check('food-safety category H1 names the category', data.h1.includes('食品安全检测仪器'), data.h1)
  })

  await pageCheck(browser, '/products/422', { width: 1440, height: 900 }, async ({ data }) => {
    check('product 422 has the target title', data.h1 === '走航式（实验室）海水营养盐自动分析仪', data.h1)
    check('product 422 has a prefilled quote link', data.links.some(href => {
      if (!href.startsWith('/contact?')) return false
      const query = new URL(href, base).searchParams
      return query.get('intent') === 'product' && query.get('mode') === 'quote' && Boolean(query.get('subject'))
    }))
    check('product 422 links to comparison', data.links.includes('/compare?product=422'))
  })

  await pageCheck(browser, '/solutions', { width: 1440, height: 900 }, async ({ page, data }) => {
    check('solutions index lists all 12 target solutions', await page.locator('.industry-item').count() === 12, String(await page.locator('.industry-item').count()))
    check('solutions index offers the products/solutions switch', await page.locator('.catalog-mode-tabs a[href="/solutions"]').getAttribute('aria-current') === 'page' && await page.locator('.catalog-mode-tabs a[href="/products"]').count() === 1)
    for (const retired of ['aquaculture', 'surface-water', 'groundwater']) check(`solutions index has no ${retired} group`, await page.locator(`#${retired}`).count() === 0)
    check('solutions index keeps ocean as a grouped anchor', await page.locator('#ocean.solution-group').count() === 1 && (await page.locator('#ocean').innerText()).includes('海洋监测与观测'))
    check('solutions index links to the featured buoy solution', data.links.includes('/solutions/338'))
  })

  await pageCheck(browser, '/solutions/338', { width: 1440, height: 900 }, async ({ data }) => {
    check('solution 338 has the target title', data.h1 === '海洋生态预警监测浮标', data.h1)
    check('solution 338 has a prefilled consultation link', data.links.some(href => href.startsWith('/contact?subject=') && href.includes('#inquiry-form')))
  })

  await pageCheck(browser, '/cases/200', { width: 1440, height: 900 }, async ({ data }) => {
    check('case 200 has the target title', data.h1 === '澳门生态监测预警浮标', data.h1)
  })

  await pageCheck(browser, '/insights/436', { width: 1440, height: 900 }, async ({ data }) => {
    check('insight 436 has the target title', data.h1.includes('科研仪器逐梦深蓝'), data.h1)
  })

  const contactPath = '/contact?intent=product&mode=quote&subject=' + encodeURIComponent('走航式（实验室）海水营养盐自动分析仪') + '#inquiry-form'
  await pageCheck(browser, contactPath, { width: 1440, height: 900 }, async ({ page, data }) => {
    check('contact page renders the enquiry anchor', await page.locator('#inquiry-form').count() === 1)
    if (process.env.SMOKE_STATIC === 'true') {
      check('static preview explains that online enquiries are unavailable', await page.locator('.inquiry-unavailable').count() === 1)
    } else {
      check('live contact page renders the enquiry form', await page.locator('form.inquiry-form').count() === 1)
      check('contact form preserves the product subject', data.text.includes('正在咨询：走航式（实验室）海水营养盐自动分析仪'))
    }
    check('contact page exposes the published address', data.text.includes('厦门市思明区软件园二期望海路23号'), '')
  })

  await pageCheck(browser, '/search?q=' + encodeURIComponent('走航式'), { width: 1440, height: 900 }, async ({ page, data }) => {
    const first = page.locator('.search-results a').first()
    check('site search returns a matching product first', await first.count() === 1 && await first.getAttribute('href') === '/products/422', await first.getAttribute('href').catch(() => ''))
    check('search page is reachable without legacy links', data.links.includes('/products'), '')
  })

  for (const [from, target] of [
    ['/index.aspx', '/'],
    ['/Water/list.aspx', '/products/category/walk'],
    ['/Water/info.aspx?itemid=422', '/products/422'],
    ['/fish/info.aspx?itemid=331', '/products'],
    ['/waterquality/info.aspx?itemid=431', '/products/category/estuary'],
    ['/products/331', '/products'],
    ['/solutions/345', '/solutions'],
    ['/cases/393', '/cases'],
    ['/products/category/aquaculture', '/products'],
    ['/solutions/school-food-safety', '/solutions/346'],
    ['/solutions/school-food-safety/selector', '/solutions/346'],
    ['/support/school-kitchen', '/support'],
    ['/en/solutions/school-food-safety', '/en/solutions/346'],
    ['/en/support/school-kitchen', '/en/support'],
  ]) {
    const redirect = await redirectOf(from)
    const location = redirect.location ? new URL(redirect.location, base) : null
    check(`legacy route ${from} permanently redirects to ${target}`,
      (redirect.status === 301 || redirect.status === 308) && location?.pathname === target,
      `${redirect.status} ${redirect.location}`)
  }

  const landed = await fetchStatus('/solutions/346')
  check('retired school URL lands on the published food-safety solution', landed.status === 200 && landed.text.includes('校园（物联网+明厨亮灶）食安风险监管'), `status ${landed.status}`)

  const sitemap = await fetchStatus('/sitemap.xml')
  check('sitemap returns 200', sitemap.status === 200, `status ${sitemap.status}`)
  for (const route of ['/products/422', '/products/category/food-safety', '/solutions/338', '/cases/200', '/insights/436', '/en/solutions/338']) {
    check('sitemap includes ' + route, sitemap.text.includes(route))
  }
  for (const route of ['/solutions/school-food-safety', '/support/school-kitchen', '/images/']) {
    check('sitemap excludes legacy ' + route, !sitemap.text.includes(route))
  }

  const robots = await fetchStatus('/robots.txt')
  check('robots.txt returns 200', robots.status === 200, `status ${robots.status}`)
  const indexable = process.env.SMOKE_EXPECT_INDEXABLE !== 'false'
  const rules = robotsRootRules(robots.text)
  const { allowed } = parseRobots(robots.text)
  const entries = Array.from(sitemap.text.matchAll(/<loc>([^<]+)<\/loc>/g), m => new URL(m[1]))
  const official = 'https://www.spaq.com.cn'
  if (indexable && (new URL(base).origin === official || process.env.NEXT_PUBLIC_SITE_URL === official)) {
    check('sitemap uses only official URLs', entries.length > 0 && entries.every(u => u.origin === official))
    check('robots names official sitemap', robots.text.includes('Sitemap: ' + official + '/sitemap.xml'))
    for (const bot of ['Baiduspider', 'Bytespider', 'KimiBot', 'OAI-SearchBot', 'Claude-SearchBot', 'Bingbot', 'Googlebot']) {
      const denied = entries.filter(u => !allowed(bot, u.pathname))
      check(bot + ' permits public sitemap paths', !denied.length && entries.length > 0, denied.length + ' blocked of ' + entries.length)
      check(bot + ' excludes internal routes', ['/admin', '/api/inquiry', '/preview/products/1', '/search', '/compare', '/en/search', '/en/compare'].every(p => !allowed(bot, p)))
    }
    for (const bot of ['GPTBot', 'ClaudeBot', 'CCBot', 'Google-Extended']) {
      check(bot + ' training opt-out', entries.every(u => !allowed(bot, u.pathname)))
    }
  }
  check('robots.txt default group matches the indexable mode', rules.hasDefault && rules.defaultBlocked === !indexable)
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
