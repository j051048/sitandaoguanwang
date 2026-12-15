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
      text: document.body.innerText.slice(0, 4000),
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth,
      brokenImages: images.filter(img => img.src && (!img.complete || img.width === 0)),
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
  // Public routes and content.
  const home = await pageCheck(browser, '/', { width: 1440, height: 900 }, async ({ page, data }) => {
    check('home links to the school topic', data.links.includes('/solutions/school-food-safety'))
    const carousel = page.locator('.application-carousel')
    const title = carousel.locator('.application-slide h3')
    const next = carousel.locator('.application-next')
    check('one slide or explicit empty state', await title.count() === 1 || await carousel.locator('.home-case-empty').count() === 1)
    if (process.env.SMOKE_STATIC !== 'true') check('published homepage has a featured slide', await title.count() === 1)
    if (process.env.SMOKE_EXPECT_DEFAULTS === 'true') {
      check('first slide links to school', await carousel.locator('a[href*="school-food-safety"]').count() === 1)
      check('defaults have a next arrow', await next.count() === 1)
    }
    if (await next.count() && await title.count() === 1) {
      const first = await title.innerText()
      await next.click()
      await page.waitForFunction(previous => document.querySelector('.application-slide h3')?.textContent !== previous, first)
      await next.press('ArrowLeft')
      check('keyboard returns to first slide', await title.innerText() === first)
    }
    const homeSchool = page.locator('a[href="/solutions/school-food-safety"]:visible').first()
    await Promise.all([page.waitForURL('**/solutions/school-food-safety'), homeSchool.click()])
    check('home school entry reaches the topic', new URL(page.url()).pathname === '/solutions/school-food-safety', page.url())
  })


  const school = await pageCheck(browser, '/solutions/school-food-safety', { width: 1440, height: 900 }, async ({ page, data }) => {
    check('school page names the platform', data.h1.includes('食安档案'), data.h1)
    check('school page links to the operating guide', data.links.includes('/support/school-kitchen'))
    check('school page has eight capability cards', (data.text.match(/基础信息|食材溯源|人员晨检|食材检测|智能留样|明厨亮灶|营养膳食|监管自查/g) || []).length >= 8)
    await page.locator('.school-hero__actions a[href="#school-equipment"]').click()
    check('equipment anchor', page.url().endsWith('#school-equipment'))
    check('equipment options', await page.locator('#device-test a').count() > 0)
    const sampleButtons = page.locator('#sample-selection .cc-pick button')
    const configurations = []
    for (let index = 0; index < await sampleButtons.count(); index += 1) {
      await sampleButtons.nth(index).click()
      const link = page.locator('#sample-selection .cc-preview .cc-actions a[href*="intent=product"]').first()
      const href = await link.getAttribute('href')
      if (href) configurations.push(new URL(href, base).searchParams)
    }
    check('three sample options lead to distinct school inquiries', configurations.length === 3 &&
      configurations.every(q => q.get('context') === 'school' && q.get('intent') === 'product' && q.get('subject')) &&
      new Set(configurations.map(q => q.get('subject'))).size === 3)
    check('school directory contains five equipment groups', await page.locator('#school-directory details').count() === 5)
    const guideLink = page.locator('a[href="/support/school-kitchen"]:visible').first()
    await Promise.all([page.waitForURL('**/support/school-kitchen'), guideLink.click()])
    check('school guide entry reaches the guide', new URL(page.url()).pathname === '/support/school-kitchen', page.url())
  })

  const guide = await pageCheck(browser, '/support/school-kitchen', { width: 390, height: 844 }, async ({ data }) => {
    for (const topic of ['快检结果', '留样', '食谱', '巡更']) {
      check(`guide covers ${topic}`, data.text.includes(topic), topic)
    }
    check('guide has four workflow questions', data.headings.filter(h => h.endsWith('？')).length >= 4, data.headings.join(' | '))
  })
  check('guide has Chinese lang', guide.htmlLang === 'zh-CN', guide.htmlLang)

  const enSchool = await pageCheck(browser, '/en/solutions/school-food-safety', { width: 390, height: 844 }, async ({ data }) => {
    check('English school page has English H1', /one school lunch/i.test(data.h1), data.h1)
    check('English school page links to English guide', data.links.includes('/en/support/school-kitchen'))
    check('English school page has hreflang zh', data.alternates.some(a => a.lang === 'zh-CN'))
  })
  check('English school page has English lang', enSchool.htmlLang === 'en', enSchool.htmlLang)

  await pageCheck(browser, '/en/support/school-kitchen', { width: 390, height: 844 }, async ({ data }) => {
    check('English guide covers testing', /test/i.test(data.text))
    check('English guide covers retention', /sample/i.test(data.text))
  })

  await pageCheck(browser, '/products', { width: 1440, height: 900 }, async ({ data }) => {
    check('product index exposes the school equipment entry', data.text.includes('校园食堂配套设备'), 'school kit')
    check('school equipment entry links to the topic', data.links.some(link => link.includes('/solutions/school-food-safety')))
  })

  const demo = school.links.find(url => url.includes('/contact?intent=solution') && url.includes('context=school'))
  check('school demo has context', Boolean(demo))
  if (demo) await pageCheck(browser, demo, { width: 375, height: 812 }, async ({ page }) => {
    if (process.env.SMOKE_STATIC === 'true') {
      check('preview offers direct contact', await page.locator('#inquiry-form a').count() > 0)
      return
    }
    check('school form receives subject', (await page.locator('#inquiry-subject').inputValue()).includes('学校平台演示'))
    check('solution intent', await page.locator('#inquiry-intent').inputValue() === 'solution')
  })

  const model = school.links.find(href => href.startsWith('/products/') && href.includes('context=school'))
  if (model) {
    for (const href of [model, model.split('?')[0]]) {
      await pageCheck(browser, href, { width: 375, height: 812 }, async ({ data }) => {
        const actions = data.links.filter(link => link.startsWith('/contact?intent=product'))
        check('model actions preserve entry intent ' + href, actions.length > 0 && actions.every(link =>
          new URL(link, base).searchParams.get('context') === (href === model ? 'school' : null)))
      })
    }
  }
  for (const [term, target] of [['学校食安平台', '/solutions/school-food-safety'], ['巡更漏检', '/support/school-kitchen'], ['patrol', '/en/support/school-kitchen']]) {
    const page = await browser.newPage()
    await page.goto(base + (target.startsWith('/en/') ? '/en' : '') + '/search?q=' + encodeURIComponent(term))
    const first = page.locator('.search-results a').first()
    check('top search result for ' + term, await first.count() > 0 && await first.getAttribute('href') === target)
    await page.close()
  }
  // SEO and release surface.
  const sitemap = await fetchStatus('/sitemap.xml')
  check('sitemap returns 200', sitemap.status === 200, `status ${sitemap.status}`)
  check('sitemap includes the school topic', sitemap.text.includes('/solutions/school-food-safety'))
  check('sitemap includes the school guide', sitemap.text.includes('/support/school-kitchen'))
  check('sitemap includes English school topic', sitemap.text.includes('/en/solutions/school-food-safety'))

  check('English guide in sitemap', sitemap.text.includes('/en/support/school-kitchen'))
  const robots = await fetchStatus('/robots.txt')
  check('robots.txt returns 200', robots.status === 200, `status ${robots.status}`)
  const indexable = process.env.SMOKE_EXPECT_INDEXABLE !== 'false'
  const rules = robotsRootRules(robots.text)
  const { allowed } = parseRobots(robots.text)
  const entries = Array.from(sitemap.text.matchAll(/<loc>([^<]+)<\/loc>/g), m => new URL(m[1]))
  const official = 'https://zhz.flydao.top'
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
