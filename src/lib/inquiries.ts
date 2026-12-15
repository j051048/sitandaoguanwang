import { createHmac, randomUUID } from 'node:crypto'
import { newInquiryNotice, postNotice } from './inquiry-webhook'
import { sharedPool, signal } from './runtime-metrics'
import { type PoolClient } from 'pg'
import { getCMS } from './catalog'
import type { Inquiry } from '@/payload-types'
import { deliverInquiryNotification, MAX_NOTIFICATION_ATTEMPTS, type NotificationResult } from './inquiry-notifications'
import { claimNotification, releaseNotification, retryDelaySeconds, saveNotificationState } from './notification-queue'
export const pool = sharedPool('inquiry')
export function hashIP(ip: string) {
  if (!process.env.PAYLOAD_SECRET) throw new Error('Inquiry secret is not configured')
  return createHmac('sha256', process.env.PAYLOAD_SECRET).update(ip).digest('hex')
}

type NotificationStatus = Pick<Inquiry, 'notificationStatus' | 'notificationAttempts'>

/**
 * State after a claim was refused: the caller still needs an honest answer, but
 * the row is normally recent enough for a single indexed read.
 */
async function refusal(client: PoolClient, id: number, maxAttempts: number): Promise<NotificationResult> {
  const result = await client.query<{ status: string | null; attempts: string | null; leased: boolean }>(
    `SELECT notification_status AS status, notification_attempts AS attempts,
            COALESCE(notification_lease_until > now(), false) AS leased
       FROM inquiries WHERE id = $1`,
    [id],
  )
  const row = result.rows[0]
  if (!row) return 'skipped'
  if (row.status === 'sent' || row.status === 'disabled') return 'skipped'
  if (Number(row.attempts || 0) >= maxAttempts) return 'exhausted'
  return 'busy'
}

/**
 * Deliver one inquiry notification. The claim, the external call and the receipt
 * are separate steps on purpose: a slow receiver must never hold a transaction,
 * and a worker that lost its lease must never mark the row as sent.
 *
 * `options.client` lets the retry cron reuse its lock connection instead of
 * competing with customer submissions for the small shared pool.
 */
export async function notifyInquiry(inquiry: Pick<Inquiry, 'id'>, options: { client?: PoolClient } = {}): Promise<NotificationResult> {
  const endpoint = process.env.INQUIRY_WEBHOOK_URL
  let held: PoolClient | undefined
  try {
    const cms = await getCMS()
    const client = options.client ?? (held = await pool.connect())
    const token = randomUUID()
    const claim = await claimNotification(client, inquiry.id, token)
    if (!claim) return await refusal(client, inquiry.id, MAX_NOTIFICATION_ATTEMPTS)
    const result = await deliverInquiryNotification({
      enabled: Boolean(endpoint),
      latest: () => cms.findByID({ collection: 'inquiries', id: inquiry.id, overrideAccess: true }),
      save: async (data: NotificationStatus) => {
        const status = (data.notificationStatus || 'pending') as 'pending' | 'sent' | 'failed' | 'disabled'
        const attempts = data.notificationAttempts || 0
        const ok = await saveNotificationState(client, {
          id: inquiry.id, token, status, attempts,
          nextAttemptAt: status === 'failed' ? new Date(Date.now() + retryDelaySeconds(attempts) * 1000) : null,
        })
        // Another worker owns the row now; stop before sending anything.
        if (!ok) throw new Error('Notification claim expired')
      },
      send: latest => postNotice(endpoint!, newInquiryNotice(latest)),
    })
    if (result === 'sent' || result === 'failed') signal('notification_delivery', result === 'failed')
    if (result === 'skipped') await releaseNotification(client, inquiry.id, token)
    return result
  } catch {
    console.error('[inquiries] 通知未能完成，定时任务将重试。')
    signal('notification_delivery', true)
    return 'failed'
  } finally {
    held?.release()
  }
}

export async function readLimitedBody(request: Request, max = 16000) {
  const reader = request.body?.getReader()
  if (!reader) throw new Error('Empty body')
  let bytes = 0
  const buffers: Uint8Array[] = []
  try {
    while (true) {
      const { value, done } = await reader.read()
      if (done) break
      bytes += value.length
      if (bytes > max) throw new Error('Body too large')
      buffers.push(value)
    }
  } finally {
    await reader.cancel()
  }
  return JSON.parse(Buffer.concat(buffers).toString('utf8'))
}
