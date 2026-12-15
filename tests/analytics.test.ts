import assert from 'node:assert/strict'
import test from 'node:test'
import { getAnalyticsSummary, parsePlausible, parseUmami } from '../src/lib/analytics'

test('analytics parsers accept real provider shapes and reject unknown data', () => {
  assert.deepEqual(parsePlausible({ results: { visitors: { value: 12 }, pageviews: { value: 34 } } }), { visitors: 12, pageviews: 34 })
  assert.deepEqual(parseUmami({ visitors: 5, pageviews: 9 }), { visitors: 5, pageviews: 9 })
  assert.equal(parsePlausible({ results: {} }), null)
  assert.equal(parseUmami({ visitors: 'n/a', pageviews: 9 }), null)
})

test('analytics reports missing configuration instead of inventing numbers', async () => {
  const summary = await getAnalyticsSummary({ NODE_ENV: 'test', ANALYTICS_PROVIDER: '' }, new Date('2026-12-04T14:00:00.000Z'))
  assert.equal(summary.configured, false)
  assert.equal(summary.ok, false)
  assert.ok(summary.missing?.some(item => item.includes('ANALYTICS_PROVIDER')))
  assert.equal(summary.periodLabel, '最近 7 天')
})

test('analytics reads Plausible and Umami through their real endpoints', async () => {
  const original = globalThis.fetch
  try {
    const calls: string[] = []
    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      calls.push(String(input))
      const headers = init?.headers as Record<string, string>
      assert.ok(headers.Authorization === 'Bearer test-token' || headers['x-umami-api-key'] === 'test-token')
      return new Response(JSON.stringify(String(input).includes('/api/v1/stats') ? { results: { visitors: { value: 7 }, pageviews: { value: 11 } } } : { visitors: 8, pageviews: 13 }), { status: 200, headers: { 'content-type': 'application/json' } })
    }) as typeof fetch

    const plausible = await getAnalyticsSummary({ NODE_ENV: 'test', ANALYTICS_PROVIDER: 'plausible', ANALYTICS_SITE_ID: 'zhz.example', ANALYTICS_API_TOKEN: 'test-token' })
    assert.equal(plausible.ok, true)
    assert.equal(plausible.visitors, 7)
    assert.equal(plausible.pageviews, 11)

    const umami = await getAnalyticsSummary({ NODE_ENV: 'test', ANALYTICS_PROVIDER: 'umami', ANALYTICS_SITE_ID: 'site-1', ANALYTICS_API_URL: 'https://umami.example', ANALYTICS_API_TOKEN: 'test-token' })
    assert.equal(umami.ok, true)
    assert.equal(umami.visitors, 8)
    assert.equal(umami.pageviews, 13)
    assert.ok(calls.some(url => url.includes('site_id=zhz.example')))
    assert.ok(calls.some(url => url.includes('/api/websites/site-1/stats')))
  } finally {
    globalThis.fetch = original
  }
})
