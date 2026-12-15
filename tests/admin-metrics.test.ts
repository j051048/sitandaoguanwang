import assert from 'node:assert/strict'
import { test } from 'node:test'
import { adminMetrics } from '../src/lib/admin-metrics'

const now = new Date('2026-12-12T08:00:00.000Z') // 北京时间 16:00

test('counts today and this month using Beijing time', () => {
  const metrics = adminMetrics([
    { createdAt: '2026-12-12T00:30:00.000Z', status: 'new', mode: 'demo' },
    { createdAt: '2026-12-11T15:30:00.000Z', status: 'working', mode: 'quote' }, // 北京 12-11 23:30，本月非今日
    { createdAt: '2026-11-30T15:30:00.000Z', status: 'done', mode: 'plan' }, // 北京 11-30 23:30，上个月
  ], now)
  assert.equal(metrics.today, 1)
  assert.equal(metrics.thisMonth, 2)
  assert.equal(metrics.pending, 1)
  assert.equal(metrics.following, 1)
  assert.equal(metrics.done, 1)
})

test('groups by mode and source with the busiest first', () => {
  const metrics = adminMetrics([
    { createdAt: '2026-12-12T01:00:00.000Z', mode: 'demo', sourcePage: '/solutions/school-food-safety' },
    { createdAt: '2026-12-12T02:00:00.000Z', mode: 'demo', sourcePage: '/products/efd-f1560' },
    { createdAt: '2026-12-12T03:00:00.000Z', mode: 'quote', sourcePage: '/solutions/school-food-safety' },
  ], now)
  assert.deepEqual(metrics.byMode[0], { mode: 'demo', count: 2 })
  assert.deepEqual(metrics.bySource[0], { source: '/solutions/school-food-safety', count: 2 })
})

test('averages only valid first-follow gaps', () => {
  const metrics = adminMetrics([
    { createdAt: '2026-12-12T00:00:00.000Z', firstContactedAt: '2026-12-12T02:00:00.000Z' },
    { createdAt: '2026-12-12T00:00:00.000Z', followUpAt: '2026-12-12T04:00:00.000Z' },
    { createdAt: '2026-12-12T00:00:00.000Z', firstContactedAt: '2026-12-12T00:00:00.000Z' }, // 0 小时也计入
    { createdAt: '2026-12-12T00:00:00.000Z' },
  ], now)
  assert.equal(metrics.averageFirstFollowHours, 1)
})

test('empty input yields zeros and null average', () => {
  assert.deepEqual(adminMetrics([], now), {
    today: 0, thisMonth: 0, pending: 0, following: 0, done: 0,
    byMode: [], bySource: [], averageFirstFollowHours: null,
  })
})
