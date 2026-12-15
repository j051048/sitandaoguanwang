import type { Inquiry } from '@/payload-types'

export const MAX_NOTIFICATION_ATTEMPTS = 5
export type NotificationResult = 'sent' | 'failed' | 'disabled' | 'skipped' | 'exhausted' | 'busy'
type NotificationState = Pick<Inquiry, 'notificationStatus' | 'notificationAttempts'>

/** Call under the per-inquiry database lock, and always read fresh state inside it. */
export async function deliverInquiryNotification(options: {
  enabled: boolean
  latest: () => Promise<Inquiry>
  save: (data: NotificationState) => Promise<void>
  send: (inquiry: Inquiry) => Promise<void>
}): Promise<NotificationResult> {
  const inquiry = await options.latest()
  if (inquiry.notificationStatus === 'sent' || inquiry.notificationStatus === 'disabled') return 'skipped'
  if (!options.enabled) {
    await options.save({ notificationStatus: 'disabled', notificationAttempts: inquiry.notificationAttempts || 0 })
    return 'disabled'
  }
  const attempts = inquiry.notificationAttempts || 0
  if (attempts >= MAX_NOTIFICATION_ATTEMPTS) return 'exhausted'
  // Persist before delivery, so crashes also consume an attempt. The receiver must
  // honour the stable Idempotency-Key when delivery succeeded but acknowledgement failed.
  await options.save({ notificationStatus: 'pending', notificationAttempts: attempts + 1 })
  let status: 'sent' | 'failed' = 'sent'
  try { await options.send(inquiry) } catch { status = 'failed' }
  await options.save({ notificationStatus: status, notificationAttempts: attempts + 1 })
  return status
}

export type NotificationLockClient = {
  query: (text: string, values?: unknown[]) => Promise<{ rows: { locked?: boolean }[] }>
  release: () => void
}

/** Advisory locks work across application instances and release after process failure. */
export async function withNotificationLock(
  client: NotificationLockClient,
  id: number,
  deliver: () => Promise<NotificationResult>,
): Promise<NotificationResult> {
  try {
    await client.query('BEGIN')
    const result = await client.query('SELECT pg_try_advisory_xact_lock(hashtext($1)) AS locked', [`inquiry-notification:${id}`])
    if (!result.rows[0]?.locked) return 'busy'
    return await deliver()
  } finally {
    try { await client.query('ROLLBACK') } finally { client.release() }
  }
}
