import { sharedPool } from './runtime-metrics'
import { Pool } from 'pg'

// 独立小池：后台聚合查询不与咨询写入共用连接预算。
let pool: Pool | undefined
function analyticsPool() {
  pool ??= sharedPool('analytics')
  return pool
}
export async function closeAnalyticsPool() {
  await pool?.end()
  pool = undefined
}

export type AnalyticsRange = 7 | 30 | 90

export type AnalyticsFilters = {
  days: AnalyticsRange
  mode?: string
  sourcePage?: string
}

export type AnalyticsBucket = { key: string; count: number }

export type AnalyticsOverview = {
  total: number
  today: number
  thisMonth: number
  pending: number
  following: number
  done: number
  invalid: number
  averageFirstFollowHours: number | null
  byMode: AnalyticsBucket[]
  bySource: AnalyticsBucket[]
  byDay: AnalyticsBucket[]
  selectorPage: number
  qualified: number
  unknownSource: number
  directSource: number
  duplicateContacts: number
  windowDays: AnalyticsRange
  filters: { mode: string | null; sourcePage: string | null }
}

/** 只接受白名单值，避免把用户输入拼进 SQL。 */
export function parseAnalyticsFilters(params: { days?: string; mode?: string; sourcePage?: string }): AnalyticsFilters {
  const days = params.days === '7' ? 7 : params.days === '90' ? 90 : 30
  const mode = params.mode && /^[a-z]{2,32}$/.test(params.mode) ? params.mode : undefined
  const sourcePage = params.sourcePage && /^\/[a-z0-9/_-]{0,80}$/i.test(params.sourcePage) ? params.sourcePage : undefined
  return { days, mode, sourcePage }
}

/**
 * D06：后台经营数据用数据库聚合，不再把全部咨询拉回内存。
 * 时间按北京时间分桶；分母、去重与“未知来源”在 SQL 里定义清楚。
 */
export async function analyticsOverview(filters: AnalyticsFilters): Promise<AnalyticsOverview> {
  const days = filters.days
  const mode = filters.mode ?? null
  const sourcePage = filters.sourcePage ?? null
  const client = await analyticsPool().connect()
  try {
    const scope = `($2::text IS NULL OR mode::text = $2::text)
        AND ($3::text IS NULL OR source_page = $3::text)
        AND created_at <= now()`
    const where = `WHERE created_at >= now() - make_interval(days => $1::int) AND ${scope}`
    const since = (unit: 'day' | 'month') =>
      `(SELECT count(*)::int FROM inquiries WHERE ${scope}
        AND created_at >= (date_trunc('${unit}', now() AT TIME ZONE 'Asia/Shanghai') AT TIME ZONE 'Asia/Shanghai'))`
    const totals = await client.query<{
      total: string
      today: string
      this_month: string
      pending: string
      following: string
      done: string
      invalid: string
      avg_hours: string | null
      selector_page: string
      qualified: string
      unknown_source: string
      direct_source: string
      duplicate_contacts: string
    }>(
      `SELECT count(*)::int AS total,
              ${since('day')} AS today,
              ${since('month')} AS this_month,
              count(*) FILTER (WHERE status = 'new')::int AS pending,
              count(*) FILTER (WHERE status = 'working')::int AS following,
              count(*) FILTER (WHERE status = 'done')::int AS done,
              count(*) FILTER (WHERE outcome = 'invalid')::int AS invalid,
              avg(EXTRACT(EPOCH FROM (first_contacted_at - created_at)) / 3600) FILTER (WHERE first_contacted_at IS NOT NULL) AS avg_hours,
              count(*) FILTER (WHERE source_page IN ('/solutions/school-food-safety/selector','/en/solutions/school-food-safety/selector'))::int AS selector_page,
              count(*) FILTER (WHERE lead_id IS NOT NULL AND converted_at IS NOT NULL AND COALESCE(outcome,'') <> 'invalid')::int AS qualified,
              count(*) FILTER (WHERE source_page IS NULL OR source_page = '')::int AS unknown_source,
              count(*) FILTER (WHERE source_page = '/')::int AS direct_source,
              COALESCE(sum(dup.n - 1), 0)::int AS duplicate_contacts
         FROM inquiries i
         LEFT JOIN LATERAL (
           SELECT count(*)::int AS n FROM inquiries d WHERE d.contact = i.contact
         ) dup ON true
         ${where}`,
      [days, mode, sourcePage],
    )
    const group = async (column: 'mode' | 'source_page') =>
      (
        await client.query<{ key: string | null; count: string }>(
          `SELECT ${column} AS key, count(*)::int AS count FROM inquiries ${where} GROUP BY ${column} ORDER BY count(*) DESC, key LIMIT 8`,
          [days, mode, sourcePage],
        )
      ).rows.map(row => ({ key: row.key || '（未知）', count: Number(row.count) }))
    const byDay = (
      await client.query<{ key: string; count: string }>(
        `SELECT to_char(date_trunc('day', created_at AT TIME ZONE 'Asia/Shanghai'), 'MM-DD') AS key,
                count(*)::int AS count
           FROM inquiries ${where}
          GROUP BY 1
          ORDER BY min(created_at)`,
        [days, mode, sourcePage],
      )
    ).rows.map(row => ({ key: row.key, count: Number(row.count) }))

    const row = totals.rows[0]
    const avg = row.avg_hours === null ? null : Math.round(Number(row.avg_hours) * 10) / 10
    return {
      total: Number(row.total),
      today: Number(row.today),
      thisMonth: Number(row.this_month),
      pending: Number(row.pending),
      following: Number(row.following),
      done: Number(row.done),
      invalid: Number(row.invalid),
      averageFirstFollowHours: avg,
      byMode: await group('mode'),
      bySource: await group('source_page'),
      byDay,
      selectorPage: Number(row.selector_page),
      qualified: Number(row.qualified),
      unknownSource: Number(row.unknown_source),
      directSource: Number(row.direct_source),
      duplicateContacts: Number(row.duplicate_contacts),
      windowDays: days,
      filters: { mode, sourcePage },
    }
  } finally {
    client.release()
  }
}
