import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parseRumSample, percentile, routeTemplate, summarizeRum, type RumSample } from '../src/lib/rum'

test('route templates drop query strings and record identifiers', () => {
  assert.equal(routeTemplate('/'), '/')
  assert.equal(routeTemplate('/products?q=FD&page=2'), '/products')
  assert.equal(routeTemplate('/products/school-kitchen-instrument'), '/products/school-kitchen-instrument')
  assert.equal(routeTemplate('/products/category/forensics'), '/products/category/forensics')
  assert.equal(routeTemplate('/products/category/12345'), '/products/category/#')
  assert.equal(routeTemplate('/news/8f0c2d9a91b64f0c'), '/news/#')
  assert.equal(routeTemplate('/api/users/42/token'), '/api/users/#/token')
  const longRoute = routeTemplate('/' + ['a', 'b', 'c', 'd', 'e'].map((letter) => letter.repeat(40)).join('/'))
  assert.ok(longRoute.length <= 120, `route template should stay short, got ${longRoute.length}`)
  assert.ok(longRoute.startsWith('/'))
})

test('rum samples are validated before they reach the database', () => {
  assert.deepEqual(parseRumSample({ metric: 'LCP', value: 1800, route: '/products', device: 'mobile' }), { metric: 'LCP', value: 1800, route: '/products', device: 'mobile' })
  assert.equal(parseRumSample({ metric: 'FCP', value: 1800, route: '/products' }), null)
  assert.equal(parseRumSample({ metric: 'LCP', value: -1, route: '/products' }), null)
  assert.equal(parseRumSample({ metric: 'CLS', value: 12, route: '/products' }), null)
  assert.equal(parseRumSample({ metric: 'INP', value: 120, route: 'products' }), null)
  assert.equal(parseRumSample({ metric: 'INP', value: 120, route: `/${'a'.repeat(130)}` }), null)
  assert.equal(parseRumSample({ metric: 'INP', value: Number.NaN, route: '/products' }), null)
  assert.equal(parseRumSample({ metric: 'LCP', value: 1500, route: '/products?q=private', device: 'watch' })?.route, '/products')
  assert.equal(parseRumSample({ metric: 'LCP', value: 1500, route: '/products?q=private' })?.device, 'unknown')
})

test('percentile uses linear interpolation', () => {
  assert.equal(percentile([], 0.75), null)
  assert.equal(percentile([10], 0.75), 10)
  assert.equal(percentile([10, 20, 30, 40], 0.75), 32.5)
  assert.equal(percentile([40, 10, 30, 20], 0.5), 25)
})

test('summaries stay unknown until there are enough real samples', () => {
  const rows: RumSample[] = Array.from({ length: 19 }, (_, index) => ({ metric: 'LCP', value: 2000 + index, route: '/products', device: 'mobile' }))
  const thin = summarizeRum(rows).find((row) => row.metric === 'LCP' && row.device === 'mobile')
  assert.equal(thin?.enough, false)
  assert.equal(thin?.rating, 'unknown')
  assert.equal(thin?.samples, 19)

  const enough = summarizeRum([...rows, { metric: 'LCP', value: 2019, route: '/products', device: 'mobile' }]).find((row) => row.metric === 'LCP' && row.device === 'mobile')
  assert.equal(enough?.enough, true)
  assert.equal(enough?.p75, 2014.25)
  assert.equal(enough?.rating, 'good')
})

test('summary ratings follow the stated good/target lines', () => {
  const mobile = (values: number[], metric: RumSample['metric']): RumSample[] => values.map((value) => ({ metric, value, route: '/', device: 'mobile' }))
  const runs = summarizeRum([...mobile(Array(20).fill(1400), 'LCP'), ...mobile(Array(20).fill(120), 'INP'), ...mobile(Array(20).fill(0.02), 'CLS')])
  assert.equal(runs.find((row) => row.metric === 'LCP')?.rating, 'target')
  assert.equal(runs.find((row) => row.metric === 'INP')?.rating, 'target')
  assert.equal(runs.find((row) => row.metric === 'CLS')?.rating, 'target')
  const slow = summarizeRum([...mobile(Array(20).fill(3000), 'LCP'), ...mobile(Array(20).fill(250), 'INP'), ...mobile(Array(20).fill(0.2), 'CLS')])
  assert.equal(slow.find((row) => row.metric === 'LCP')?.rating, 'needs-work')
  assert.equal(slow.find((row) => row.metric === 'INP')?.rating, 'needs-work')
  assert.equal(slow.find((row) => row.metric === 'CLS')?.rating, 'needs-work')
})
