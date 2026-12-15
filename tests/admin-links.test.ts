import assert from 'node:assert/strict'
import test from 'node:test'
import { filterListHref, livePageHref } from '../src/lib/admin-links'

test('livePageHref maps each published content collection to its real website route', () => {
  assert.equal(livePageHref('solutions', 'food-safety'), '/solutions/food-safety')
  assert.equal(livePageHref('products', 'efd-f1050'), '/products/efd-f1050')
  assert.equal(livePageHref('cases', 'huli-lab'), '/cases/huli-lab')
  assert.equal(livePageHref('articles', 'company-news-2026'), '/insights/company-news-2026')
  assert.equal(livePageHref('resources', ''), '/support')
  assert.equal(livePageHref('resources', undefined), '/support')
})

test('livePageHref rejects missing slugs and non-public collections', () => {
  assert.equal(livePageHref('articles', ''), null)
  assert.equal(livePageHref('articles', '   '), null)
  assert.equal(livePageHref('inquiries', 'INQ-001'), null)
  assert.equal(livePageHref(undefined, 'anything'), null)
})

test('filterListHref encodes Payload list filter queries for quick dashboard links', () => {
  const url = filterListHref('inquiries', 'status', 'new')
  const parsed = new URL(url, 'http://localhost')
  assert.equal(parsed.pathname, '/admin/collections/inquiries')
  assert.equal(parsed.searchParams.get('where[or][0][and][0][status][equals]'), 'new')
})
