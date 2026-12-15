import assert from 'node:assert/strict'
import test from 'node:test'
import { parseRobots, robotsRootRules } from '../scripts/robots-policy.mjs'
import { resolveRobots } from 'next/dist/build/webpack/loaders/metadata/resolve-route-data'
import robots from '../src/app/robots'

function render(site = 'https://zhz.flydao.top', index = true) {
  const saved = { ...process.env }
  try {
    process.env.NEXT_PUBLIC_SITE_URL = site
    process.env.SITE_INDEXABLE = String(index)
    return resolveRobots(robots())
  } finally {
    for (const key of ['SITE_INDEXABLE', 'NEXT_PUBLIC_SITE_URL']) {
      if (saved[key] === undefined) delete process.env[key]
      else process.env[key] = saved[key]
    }
  }
}

test('public pages and resources work with merged Cloudflare groups, without exposing private routes', () => {
  const edge = ['Baiduspider', 'Bytespider', 'KimiBot', 'GPTBot'].map(agent =>
    'User-agent: ' + agent + '\nDisallow: /\n').join('\n')
  const content = render()
  assert.match(content, /Content-Signal: .*ai-input=yes,ai-train=no/)
  assert.match(content, /Sitemap: https:\/\/zhz\.flydao\.top\/sitemap\.xml/)
  const { allowed } = parseRobots(edge + content)
  for (const bot of ['baiduspider', 'Bytespider', 'KimiBot', 'Googlebot', 'OAI-SearchBot', 'Claude-SearchBot', 'Bingbot']) {
    for (const path of ['/', '/en', '/solutions/school-food-safety', '/support/school-kitchen', '/en/products', '/products/efd-f1150', '/images/logo.webp', '/_next/static/app.js', '/sitemap.xml']) {
      assert.equal(allowed(bot, path), true, bot + ' ' + path)
    }
    for (const path of ['/admin', '/admin/login', '/api', '/api/inquiry', '/preview/articles/1', '/search?q=food', '/en/compare']) {
      assert.equal(allowed(bot, path), false, bot + ' ' + path)
    }
  }
  for (const bot of ['GPTBot', 'ClaudeBot', 'CCBot', 'Google-Extended']) assert.equal(allowed(bot, '/solutions/school-food-safety'), false)
  assert.equal(allowed('KimiBot', '/unlisted'), false)
})

test('preview remains closed and another host gets no special crawler permissions', () => {
  const preview = render(undefined, false)
  assert.equal(parseRobots(preview).allowed('KimiBot', '/products'), false)
  assert.doesNotMatch(preview, /Content-Signal|Allow:/)
  assert.doesNotMatch(render('https://example.org'), /Baiduspider|KimiBot|Bytespider|Content-Signal/)
})

test('distinguishes crawler-specific bans from default indexing rules', () => {
  const result = robotsRootRules('User-Agent: *\nAllow: /\nUser-agent: A\nUser-agent: B\nDisallow: / # named only\nUser-agent: *\nDisallow: /admin')
  assert.deepEqual(result, { hasDefault: true, defaultBlocked: false, namedBlocks: ['A', 'B'] })
})

test('detects site-wide preview restrictions and missing defaults', () => {
  assert.equal(robotsRootRules('User-agent: *\r\nDisallow: /').defaultBlocked, true)
  assert.equal(robotsRootRules('User-agent: A\nDisallow: /').hasDefault, false)
  assert.equal(robotsRootRules('User-agent: *\nAllow: /\nUser-agent: *\nDisallow: /*').defaultBlocked, true)
})
