import { measureRequest, sharedPool, signal, record } from '@/lib/runtime-metrics'
import { timingSafeEqual } from 'node:crypto'
import { type PoolClient } from 'pg'
import { withCronLock } from '@/lib/cron-locks'
import { logEvent } from '@/lib/operational-log'
import { notifyInquiry } from '@/lib/inquiries'
import {
  NOTIFICATION_BATCH, NOTIFICATION_MAX_ROUNDS, notificationBacklog, selectNotificationBatch,
} from '@/lib/notification-queue'

const json = (body: object, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })

function authorized(request: Request) {
  const secret = process.env.CRON_SECRET
  const supplied = Buffer.from(request.headers.get('authorization') || '')
  const expected = Buffer.from(`Bearer ${secret}`)
  return Boolean(secret) && supplied.length === expected.length && timingSafeEqual(supplied, expected)
}

/**
 * Retry pending inquiry notices.
 *
 * The external call happens outside every transaction; each row is claimed with a
 * short atomic update and the receipt is written back only if that claim is still
 * owned. A slow or failing receiver therefore never blocks editors, and a crashed
 * run leaves a claim that simply expires.
 */
export async function GET(request: Request) {
  return measureRequest('cron_notifications', () => handle(request))
}

async function handle(request: Request) {
  if (!authorized(request)) return json({ error: 'Unauthorized' }, 401)
  if (!process.env.DATABASE_URL) return json({ error: '通知重试暂不可用' }, 503)

  const pool = sharedPool('cron')
  let client: PoolClient | undefined
  try { client = await pool.connect() } catch {
    return json({ error: '通知重试暂不可用' }, 503)
  }
  if (!client) return json({ error: '通知重试暂不可用' }, 503)
  try {
    const started = performance.now()
    const outcome = await withCronLock(client, 'notifications', async () => {
      const results: Record<string, number> = {}
      const seen = new Set<number>()
      for (let round = 0; round < NOTIFICATION_MAX_ROUNDS; round++) {
        const ids = await selectNotificationBatch(client, { limit: NOTIFICATION_BATCH, exclude: [...seen] })
        if (!ids.length) break
        for (const id of ids) {
          seen.add(id)
          const result = await notifyInquiry({ id }, { client })
          results[result] = (results[result] || 0) + 1
        }
      }
      const backlog = await notificationBacklog(client)
      signal('notifications_backlog', backlog.exhausted > 0 || (backlog.oldestMinutes ?? 0) >= 15)
      return { processed: seen.size, results, backlog }
    })
    if (!outcome.ran) return json({ processed: 0, skipped: true })
    const hasFailures = Boolean(outcome.value.results.failed)
    record('schedule.notifications', performance.now()-started, hasFailures ? 'task' : undefined)
    signal('schedule_notifications',hasFailures)
    return json(outcome.value)
  } catch {
    logEvent('error', 'notification_retry_failed')
    return json({ error: 'Notification retry unavailable' }, 503)
  }
}
