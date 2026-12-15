import { measureRequest, sharedPool, signal, record } from '@/lib/runtime-metrics'
import { randomUUID, timingSafeEqual } from 'node:crypto'
import { type PoolClient } from 'pg'
import { followUpNotice, postNotice } from '@/lib/inquiry-webhook'
import { withCronLock } from '@/lib/cron-locks'
import {
  claimReminder, completeReminder, failReminder, releaseReminder, reminderBacklog,
  REMINDER_BATCH, REMINDER_MAX_ROUNDS, selectReminderBatch,
} from '@/lib/notification-queue'
import type { Inquiry } from '@/payload-types'

const json = (body: object, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })

function authorized(request: Request) {
  const secret = process.env.CRON_SECRET
  const supplied = Buffer.from(request.headers.get('authorization') || '')
  const expected = Buffer.from(`Bearer ${secret}`)
  return Boolean(secret) && supplied.length === expected.length && timingSafeEqual(supplied, expected)
}

type Delivery = 'sent' | 'failed' | 'skipped'

/**
 * Deliver one due reminder.
 *
 * The claim consumes an attempt and records the exact `follow_up_at` it is about.
 * The receipt is only written when the schedule is still the same, so a reminder
 * that was rescheduled or cancelled while the receiver was slow cannot stamp the
 * new plan. Rescheduling resets the attempt counter (see the collection hook).
 */
async function deliver(client: PoolClient, id: number, cutoff: Date, url: string): Promise<Delivery> {
  const token = randomUUID()
  const claim = await claimReminder(client, { id, token, cutoff })
  if (!claim) return 'skipped'
  const followUpAt = new Date(claim.followUpAt)
  try {
    await postNotice(url, followUpNotice({
      id: claim.id, reference: claim.reference,
      mode: claim.mode as Inquiry['mode'], status: claim.status, followUpAt,
    }))
  } catch {
    await failReminder(client, { id, token, attempts: Number(claim.attempts) })
    return 'failed'
  }
  const receipt = await completeReminder(client, { id, token, followUpAt })
  if (!receipt) {
    await releaseReminder(client, id, token)
    return 'skipped'
  }
  return 'sent'
}

export async function GET(request: Request) {
  return measureRequest('cron_follow-ups', () => handle(request))
}

async function handle(request: Request) {
  if (!authorized(request)) return json({ error: 'Unauthorized' }, 401)
  const url = process.env.INQUIRY_WEBHOOK_URL
  if (!url) return json({ disabled: true, message: '未配置通知渠道，回访提醒未发送。' })
  if (!process.env.DATABASE_URL) return json({ error: '暂时无法查询回访安排。' }, 503)

  // A dedicated connection avoids competing with inquiry submissions. Closing it releases the session lock.
  const pool = sharedPool('cron')
  let client: PoolClient | undefined
  try { client = await pool.connect() } catch {
    return json({ error: '回访提醒暂不可用' }, 503)
  }
  if (!client) return json({ error: '回访提醒暂不可用' }, 503)
  try {
    const started = performance.now()
    const outcome = await withCronLock(client, 'followUps', async () => {
      const seen = new Set<number>()
      let sent = 0, failed = 0, skipped = 0
      for (let round = 0; round < REMINDER_MAX_ROUNDS; round++) {
        const cutoff: Date = (await client.query<{ cutoff: Date }>('SELECT clock_timestamp() AS cutoff')).rows[0].cutoff
        // Take a finite snapshot so failures cannot starve the next page or loop within this run.
        const ids = await selectReminderBatch(client, { cutoff, limit: REMINDER_BATCH, exclude: [...seen] })
        if (!ids.length) break
        for (const id of ids) {
          seen.add(id)
          const result = await deliver(client, id, cutoff, url)
          if (result === 'sent') sent++
          else if (result === 'failed') failed++
          else skipped++
        }
      }
      const backlog = await reminderBacklog(client)
      signal('follow-ups_backlog', backlog.exhausted > 0 || (backlog.oldestMinutes ?? 0) >= 60)
      return { sent, failed, skipped, processed: seen.size, backlog }
    })
    if (!outcome.ran) return json({ sent: 0, skipped: true })
    const hasFailures = outcome.value.failed > 0
    record('schedule.follow-ups', performance.now()-started, hasFailures ? 'task' : undefined)
    signal('schedule_follow-ups',hasFailures)
    const { sent, failed, processed, skipped } = outcome.value
    return failed
      ? json({ sent, failed, skipped, processed, backlog: outcome.value.backlog, error: '部分回访提醒未送达，下一次执行时将重试。' }, 503)
      : json({ sent, skipped, processed, backlog: outcome.value.backlog })
  } catch {
    return json({ sent: 0, failed: 0, error: '回访提醒暂不可用，未完成的提醒将在下一次执行时重试。' }, 503)
  }
}
