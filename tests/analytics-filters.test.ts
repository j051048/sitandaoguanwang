import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parseAnalyticsFilters } from '../src/lib/analytics-aggregate'

test('D06：统计筛选只接受白名单值', () => {
  assert.deepEqual(parseAnalyticsFilters({}), { days: 30, mode: undefined, sourcePage: undefined })
  assert.equal(parseAnalyticsFilters({ days: '7' }).days, 7)
  assert.equal(parseAnalyticsFilters({ days: '90' }).days, 90)
  assert.equal(parseAnalyticsFilters({ days: '365' }).days, 30)
  assert.equal(parseAnalyticsFilters({ days: 'abc' }).days, 30)
  assert.equal(parseAnalyticsFilters({ mode: 'demo' }).mode, 'demo')
  assert.equal(parseAnalyticsFilters({ mode: "x';DROP TABLE inquiries;--" }).mode, undefined)
  assert.equal(parseAnalyticsFilters({ mode: 'MODE' }).mode, undefined)
  assert.equal(parseAnalyticsFilters({ sourcePage: '/products' }).sourcePage, '/products')
  assert.equal(parseAnalyticsFilters({ sourcePage: 'https://example.com/' }).sourcePage, undefined)
  assert.equal(parseAnalyticsFilters({ sourcePage: '/a b' }).sourcePage, undefined)
})
