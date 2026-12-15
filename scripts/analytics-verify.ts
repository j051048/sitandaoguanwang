/**
 * D06 自检：构造跨月/跨时区/超过 500 条/重复联系方式/未知来源的数据，
 * 用独立 SQL 核对 analyticsOverview 的总数与分组，结束后清理全部虚构行。
 * 只连本地隔离库（DATABASE_URL 来自 .env.local）。
 */
import { Pool } from 'pg'
import { analyticsOverview, closeAnalyticsPool, parseAnalyticsFilters } from '../src/lib/analytics-aggregate'

const PREFIX = 'ZHZ-CHECK-'
const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 2 })

async function cleanup() {
  const result = await pool.query('DELETE FROM inquiries WHERE reference LIKE $1', [`${PREFIX}%`])
  console.log('cleaned', result.rowCount)
  await pool.end()
  await closeAnalyticsPool()
}

async function main() {
  const client = await pool.connect()
  try {
    const now = Date.now()
    const rows: unknown[][] = []
    // 525 条：分散在近 120 天，跨 5 种入口 / 5 种来源（含空来源）/ 3 种状态 / 部分重复联系方式
    for (let i = 0; i < 525; i += 1) {
      const created = new Date(now - (i % 120) * 86400000)
      const mode = ['general', 'demo', 'quote', 'device', 'plan'][i % 5]
      const source = i % 7 === 0 ? null : ['/', '/products', '/solutions/school-food-safety', '/solutions/school-food-safety/selector', '/support/school-kitchen'][i % 5]
      const status = i % 9 === 0 ? 'done' : i % 4 === 0 ? 'working' : 'new'
      const outcome = i % 11 === 0 ? 'invalid' : null
      const contact = i % 3 === 0 ? 'check-shared@example.com' : `check-${i}@example.com`
      rows.push([`${PREFIX}${i}`, mode, contact, status, outcome, source, created, i % 2 === 0 ? 'solution' : 'product', `${PREFIX}req-${i}`])
    }
    // 北京时间跨月边界：11-30 23:30（UTC 15:30）与 12-01 00:30（UTC 11-30 16:30）
    rows.push([`${PREFIX}month-a`, 'general', 'check-boundary@example.com', 'new', null, '/', new Date('2026-11-30T15:30:00Z'), 'solution', `${PREFIX}req-month-a`])
    rows.push([`${PREFIX}month-b`, 'general', 'check-boundary@example.com', 'done', null, '/', new Date('2026-11-30T16:30:00Z'), 'solution', `${PREFIX}req-month-b`])
    for (const row of rows) {
      await client.query(
        `INSERT INTO inquiries (reference, mode, contact, status, outcome, source_page, created_at, consent_at, intent, request_id, updated_at)
         VALUES ($1,
                 CAST($2 AS "enum_inquiries_mode"),
                 $3,
                 CAST($4 AS "enum_inquiries_status"),
                 CAST($5 AS "enum_inquiries_outcome"),
                 $6,
                 $7::timestamptz,
                 now(),
                 CAST($8 AS "enum_inquiries_intent"),
                 $9,
                 $7::timestamptz)`,
        row,
      )
    }
    console.log('inserted', rows.length)

    const total = await analyticsOverview(parseAnalyticsFilters({ days: '90' }))
    const expected = await client.query<{ total: string; modes: string; statuses: string; unknown: string; dup: string }>(
      `SELECT count(*)::int AS total,
              count(DISTINCT mode)::int AS modes,
              count(DISTINCT status)::int AS statuses,
              count(*) FILTER (WHERE source_page IS NULL OR source_page = '')::int AS unknown,
              COALESCE(sum(dup.n - 1), 0)::int AS dup
         FROM inquiries i
         LEFT JOIN LATERAL (SELECT count(*)::int AS n FROM inquiries d WHERE d.contact = i.contact) dup ON true
        WHERE created_at >= now() - interval '90 days'`,
    )
    const e = expected.rows[0]
    const checks: Record<string, boolean> = {
      total: total.total === Number(e.total),
      modes: total.byMode.reduce((sum, item) => sum + item.count, 0) === total.total,
      sources: total.bySource.reduce((sum, item) => sum + item.count, 0) === total.total,
      days: total.byDay.reduce((sum, item) => sum + item.count, 0) === total.total,
      unknownSource: total.unknownSource === Number(e.unknown),
      duplicateContacts: total.duplicateContacts === Number(e.dup),
      statusSum: total.pending + total.following + total.done <= total.total,
      window90: total.windowDays === 90,
    }
    const filtered = await analyticsOverview(parseAnalyticsFilters({ days: '90', mode: 'demo' }))
    const expectedDemo = await client.query<{ n: string }>(
      `SELECT count(*)::int AS n FROM inquiries WHERE created_at >= now() - interval '90 days' AND mode = 'demo'`,
    )
    checks['filterMode'] = filtered.total === Number(expectedDemo.rows[0].n)
    const selector = await analyticsOverview(parseAnalyticsFilters({ days: '90', sourcePage: '/solutions/school-food-safety/selector' }))
    const expectedSelector = await client.query<{ n: string }>(
      `SELECT count(*)::int AS n FROM inquiries WHERE created_at >= now() - interval '90 days' AND source_page = '/solutions/school-food-safety/selector'`,
    )
    checks['filterSource'] = selector.total === Number(expectedSelector.rows[0].n)
    const bad = await analyticsOverview(parseAnalyticsFilters({ days: 'abc' as string, mode: 'x;DROP TABLE inquiries' }))
    checks['rejectsInjection'] = bad.windowDays === 30 && bad.filters.mode === null

    console.log(JSON.stringify({ total, checks, pass: Object.values(checks).every(Boolean) }, null, 2))
    if (!Object.values(checks).every(Boolean)) process.exitCode = 1
    client.release()
  } catch (error) {
    client.release()
    throw error
  } finally {
    await cleanup()
  }
}

main().catch(async error => {
  console.error(error)
  process.exitCode = 1
})
