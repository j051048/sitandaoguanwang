import { runtimeSnapshot, sharedPool, signal } from './runtime-metrics'
/**
 * C04：运行诊断数据。公开健康检查只暴露最小状态，详细量都走登录后的 detail 视图。
 */
import type { Pool } from 'pg'

export type Diagnostics = {
  runtime: ReturnType<typeof runtimeSnapshot>
  budget?: { max: number; reserved: number; connected: number; instances: number; required: number; spare: number }
  generatedAt: string
  version: string
  database: { ok: boolean; latencyMs: number | null; queryP95Ms: number | null }
  notifications: { pending: number; exhausted: number; oldestMinutes: number | null; lastSentAt: string | null }
  reminders: { due: number; oldestMinutes: number | null; lastSentAt: string | null }
  publications: { scheduled: number; stuck: number }
  checks: Array<{ name: string; ok: boolean; detail: string }>
}

function minutesSince(value: string | Date | null | undefined): number | null {
  if (!value) return null
  const time = value instanceof Date ? value.getTime() : Date.parse(value)
  if (!Number.isFinite(time)) return null
  return Math.max(0, Math.round((Date.now() - time) / 60000))
}

export function versionOf(env: NodeJS.ProcessEnv = process.env) {
  return env.VERCEL_GIT_COMMIT_SHA?.slice(0, 12) || env.GIT_COMMIT_SHA?.slice(0, 12) || env.SOURCE_COMMIT?.slice(0, 12) || 'unknown'
}

export async function collectDiagnostics(options: { pool?: Pool } = {}): Promise<Diagnostics> {
  const generatedAt = new Date().toISOString()
  const version = versionOf()
  const base: Diagnostics = {
    runtime: runtimeSnapshot(), generatedAt,
    version,
    database: { ok: false, latencyMs: null, queryP95Ms: null },
    notifications: { pending: 0, exhausted: 0, oldestMinutes: null, lastSentAt: null },
    reminders: { due: 0, oldestMinutes: null, lastSentAt: null },
    publications: { scheduled: 0, stuck: 0 },
    checks: [],
  }
  if (!process.env.DATABASE_URL && !options.pool) {
    return { ...base, checks: [{ name: 'database', ok: false, detail: '未配置 DATABASE_URL' }] }
  }

  const pool = options.pool ?? sharedPool('health')
  try {
    const started = performance.now()
    await pool.query('SELECT 1')
    base.database.ok = true
    base.database.latencyMs = Math.round((performance.now() - started) * 10) / 10
    base.database.queryP95Ms = base.runtime.series['db.all']?.p95 ?? null
    const budget = (await pool.query(`SELECT current_setting('max_connections')::int AS max,
      current_setting('superuser_reserved_connections')::int + coalesce(current_setting('reserved_connections', true)::int,0) AS reserved,
      count(*)::int AS connected FROM pg_stat_activity WHERE backend_type = 'client backend'`)).rows[0]

    const instances = Math.max(1,Math.ceil(Number(process.env.OPS_PROCESS_COUNT) || 1))
    const required = instances * base.runtime.perProcess + budget.reserved + 5
    base.budget = { ...budget, instances, required, spare: budget.max - required }
    signal('connection_budget',required > budget.max)
    const inquiries = await pool.query(
      `SELECT
         count(*) FILTER (WHERE notification_status IN ('pending','failed') AND COALESCE(notification_attempts,0) < 5)::int AS pending,
         count(*) FILTER (WHERE notification_status = 'failed' AND COALESCE(notification_attempts,0) >= 5)::int AS exhausted,
         min(created_at) FILTER (WHERE notification_status IN ('pending','failed')) AS oldest,
         max(updated_at) FILTER (WHERE notification_status = 'sent') AS last_sent
       FROM inquiries`,
    )
    const row = inquiries.rows[0] || {}
    base.notifications = {
      pending: Number(row.pending || 0),
      exhausted: Number(row.exhausted || 0),
      oldestMinutes: minutesSince(row.oldest),
      lastSentAt: row.last_sent ? new Date(row.last_sent).toISOString() : null,
    }

    const reminders = await pool.query(
      `SELECT
         count(*)::int AS due,
         min(follow_up_at) AS oldest,
         (SELECT max(reminder_sent_at) FROM inquiries) AS last_sent
       FROM inquiries
       WHERE status IN ('new','working')
         AND outcome IS DISTINCT FROM 'invalid'
         AND follow_up_at IS NOT NULL
         AND follow_up_at <= now()
         AND (reminder_sent_at IS NULL OR reminder_sent_at < follow_up_at)`,
    )
    const reminderRow = reminders.rows[0] || {}
    base.reminders = {
      due: Number(reminderRow.due || 0),
      oldestMinutes: minutesSince(reminderRow.oldest),
      lastSentAt: reminderRow.last_sent ? new Date(reminderRow.last_sent).toISOString() : null,
    }

    const scheduled = await pool.query(
      `SELECT
         (SELECT count(*)::int FROM products WHERE publish_at IS NOT NULL)
       + (SELECT count(*)::int FROM solutions WHERE publish_at IS NOT NULL)
       + (SELECT count(*)::int FROM cases WHERE publish_at IS NOT NULL)
       + (SELECT count(*)::int FROM articles WHERE publish_at IS NOT NULL) AS scheduled,
         (SELECT count(*)::int FROM products WHERE publish_attempts >= 5)
       + (SELECT count(*)::int FROM solutions WHERE publish_attempts >= 5)
       + (SELECT count(*)::int FROM cases WHERE publish_attempts >= 5)
       + (SELECT count(*)::int FROM articles WHERE publish_attempts >= 5) AS stuck`,
    )
    const scheduledRow = scheduled.rows[0] || {}
    base.publications = { scheduled: Number(scheduledRow.scheduled || 0), stuck: Number(scheduledRow.stuck || 0) }

    signal('diagnostics',false)
    signal('notifications_backlog',base.notifications.exhausted > 0 || (base.notifications.oldestMinutes ?? 0) >= 15)
    signal('follow-ups_backlog',(base.reminders.oldestMinutes ?? 0) >= 60)
    signal('publish_stuck',base.publications.stuck > 0)
    base.runtime = runtimeSnapshot()
    base.checks = [
      { name: 'database', ok: base.database.ok, detail: `延迟 ${base.database.latencyMs ?? '-'} ms` },
      { name: 'notification-backlog', ok: base.notifications.pending === 0 && base.notifications.exhausted === 0, detail: `待发 ${base.notifications.pending} 条，最久 ${base.notifications.oldestMinutes ?? 0} 分钟，已用尽重试 ${base.notifications.exhausted} 条` },
      { name: 'reminder-backlog', ok: (base.reminders.oldestMinutes ?? 0) < 60, detail: `到期 ${base.reminders.due} 条，最久 ${base.reminders.oldestMinutes ?? 0} 分钟` },
      { name: 'scheduled-publish', ok: base.publications.stuck === 0, detail: `待发布 ${base.publications.scheduled} 条，连续失败 ${base.publications.stuck} 条` },
    ]
    return base
  } catch {
    base.database.ok = false
    signal('diagnostics', true)
    return { ...base, checks: [{ name: 'database', ok: false, detail: '诊断查询失败' }] }

  }
}

export { minutesSince }
