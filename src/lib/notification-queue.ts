import type { PoolClient } from 'pg'
import { MAX_NOTIFICATION_ATTEMPTS } from './inquiry-notifications'

/**
 * Durable queue state for outbound notices.
 *
 * The business row is the outbox row: creating an inquiry stores
 * `notificationStatus = 'pending'` in the same insert, so a pending notice can
 * never exist without its inquiry. Delivery is claimed with a short atomic
 * `UPDATE`, the external HTTP call happens outside any transaction, and the
 * result is written back only when the claim token still matches. A stale worker
 * therefore cannot overwrite a newer plan, and a crashed worker's claim expires.
 */
export const NOTIFICATION_LEASE = "interval '90 seconds'"
export const NOTIFICATION_BATCH = 10
export const NOTIFICATION_MAX_ROUNDS = 5
export const REMINDER_BATCH = 10
export const REMINDER_MAX_ROUNDS = 5

const unsentReminder = `i.status IN ('new','working') AND i.outcome IS DISTINCT FROM 'invalid'
  AND i.follow_up_at IS NOT NULL
  AND (i.reminder_sent_at IS NULL OR i.reminder_sent_at < i.follow_up_at)`

const dueReminder = `${unsentReminder} AND i.follow_up_at <= $3`

/** Eligible rows, oldest first. Claiming still decides the winner per row. */
export async function selectNotificationBatch(client: PoolClient, options: {
  limit: number; maxAttempts?: number; exclude?: number[]
}): Promise<number[]> {
  const result = await client.query<{ id: number }>(
    `SELECT id FROM inquiries
      WHERE notification_status IN ('pending','failed')
        AND COALESCE(notification_attempts, 0) < $1
        AND (notification_next_attempt_at IS NULL OR notification_next_attempt_at <= now())
        AND (notification_lease_until IS NULL OR notification_lease_until <= now())
        AND NOT (id = ANY($3::int[]))
      ORDER BY created_at, id
      LIMIT $2`,
    [options.maxAttempts ?? MAX_NOTIFICATION_ATTEMPTS, options.limit, options.exclude ?? []],
  )
  return result.rows.map(row => Number(row.id))
}

/**
 * Atomic claim of one inquiry. The `WHERE` clause is re-evaluated after the row
 * lock is taken, so two workers (immediate delivery and the retry cron) cannot
 * both win the same row.
 */
export async function claimNotification(client: PoolClient, id: number, token: string, maxAttempts = MAX_NOTIFICATION_ATTEMPTS) {
  const result = await client.query<{ id: number; reference: string }>(
    `UPDATE inquiries
        SET notification_lease_until = now() + ${NOTIFICATION_LEASE},
            notification_token = $2
      WHERE id = $1
        AND notification_status IN ('pending','failed')
        AND COALESCE(notification_attempts, 0) < $3
        AND (notification_next_attempt_at IS NULL OR notification_next_attempt_at <= now())
        AND (notification_lease_until IS NULL OR notification_lease_until <= now())
      RETURNING id, reference`,
    [id, token, maxAttempts],
  )
  return result.rows[0] || null
}

/**
 * Conditional write-back. Returns false when the lease was lost (expired and
 * taken over, or superseded); the caller must then stop and not report success.
 *
 * `pending` is the pre-delivery attempt record: it renews the lease so the row
 * stays claimed while the HTTP call is in flight. Any terminal state clears it.
 */
export async function saveNotificationState(client: PoolClient, options: {
  id: number; token: string; status: 'pending' | 'sent' | 'failed' | 'disabled'
  attempts: number; nextAttemptAt?: Date | null
}): Promise<boolean> {
  const result = await client.query(
    `UPDATE inquiries
        SET notification_status = $3::"enum_inquiries_notification_status",
            notification_attempts = $4,
            notification_lease_until = CASE WHEN $3 = 'pending' THEN now() + ${NOTIFICATION_LEASE} ELSE NULL END,
            notification_token = CASE WHEN $3 = 'pending' THEN notification_token ELSE NULL END,
            notification_next_attempt_at = $5::timestamptz
      WHERE id = $1 AND notification_token = $2`,
    [options.id, options.token, options.status, options.attempts, options.nextAttemptAt ?? null],
  )
  return (result.rowCount || 0) > 0
}

export async function releaseNotification(client: PoolClient, id: number, token: string) {
  await client.query(
    'UPDATE inquiries SET notification_lease_until = NULL, notification_token = NULL WHERE id = $1 AND notification_token = $2',
    [id, token],
  )
}

/**
 * Exponential backoff for repeated failures, in seconds. The first failure is
 * retried on the next scheduled run so a transient blip recovers immediately.
 */
export function retryDelaySeconds(attempts: number) {
  if (attempts < 2) return 0
  return Math.min(30 * 2 ** (attempts - 2), 900)
}

export async function notificationBacklog(client: PoolClient, maxAttempts = MAX_NOTIFICATION_ATTEMPTS) {
  const result = await client.query<{ pending: string; exhausted: string; oldest: Date | null }>(
    `SELECT
       count(*) FILTER (WHERE notification_status IN ('pending','failed') AND COALESCE(notification_attempts, 0) < $1) AS pending,
       count(*) FILTER (WHERE notification_status = 'failed' AND COALESCE(notification_attempts, 0) >= $1) AS exhausted,
       min(created_at) FILTER (WHERE notification_status IN ('pending','failed')) AS oldest
     FROM inquiries`,
    [maxAttempts],
  )
  const row = result.rows[0]
  return {
    pending: Number(row?.pending || 0),
    exhausted: Number(row?.exhausted || 0),
    oldestMinutes: row?.oldest ? Math.max(0, Math.round((Date.now() - new Date(row.oldest).getTime()) / 60000)) : null,
  }
}

export async function selectReminderBatch(client: PoolClient, options: {
  cutoff: Date; limit?: number; maxAttempts?: number; exclude?: number[]
}): Promise<number[]> {
  const result = await client.query<{ id: number }>(
    `SELECT i.id FROM inquiries i
      WHERE ${dueReminder}
        AND COALESCE(i.reminder_attempts, 0) < $2
        AND (i.reminder_next_attempt_at IS NULL OR i.reminder_next_attempt_at <= now())
        AND (i.reminder_lease_until IS NULL OR i.reminder_lease_until <= now())
        AND NOT (i.id = ANY($4::int[]))
      ORDER BY i.follow_up_at, i.id
      LIMIT $1`,
    [options.limit ?? REMINDER_BATCH, options.maxAttempts ?? MAX_NOTIFICATION_ATTEMPTS, options.cutoff, options.exclude ?? []],
  )
  return result.rows.map(row => Number(row.id))
}

export type ClaimedReminder = {
  id: number; reference: string; mode: string | null
  status: 'new' | 'working'; followUpAt: Date; attempts: number
}

/** Claim one due reminder and consume an attempt in the same statement. */
export async function claimReminder(client: PoolClient, options: {
  id: number; token: string; cutoff: Date; maxAttempts?: number
}): Promise<ClaimedReminder | null> {
  const result = await client.query<ClaimedReminder>(
    `UPDATE inquiries i
        SET reminder_lease_until = now() + ${NOTIFICATION_LEASE},
            reminder_token = $2,
            reminder_attempts = COALESCE(i.reminder_attempts, 0) + 1
      WHERE i.id = $1 AND ${dueReminder}
        AND COALESCE(i.reminder_attempts, 0) < $4
        AND (i.reminder_next_attempt_at IS NULL OR i.reminder_next_attempt_at <= now())
        AND (i.reminder_lease_until IS NULL OR i.reminder_lease_until <= now())
      RETURNING i.id, i.reference, i.mode, i.status, i.follow_up_at AS "followUpAt",
                i.reminder_attempts AS attempts`,
    [options.id, options.token, options.cutoff, options.maxAttempts ?? MAX_NOTIFICATION_ATTEMPTS],
  )
  return result.rows[0] || null
}

/**
 * Receipt write-back. The `follow_up_at` guard is what stops a slow worker from
 * stamping a reminder onto a schedule that changed while the notice was in flight.
 */
export async function completeReminder(client: PoolClient, options: { id: number; token: string; followUpAt: Date }) {
  const result = await client.query(
    `UPDATE inquiries
        SET reminder_sent_at = clock_timestamp(),
            reminder_lease_until = NULL,
            reminder_token = NULL,
            reminder_next_attempt_at = NULL
      WHERE id = $1 AND reminder_token = $2 AND follow_up_at IS NOT DISTINCT FROM $3::timestamptz`,
    [options.id, options.token, options.followUpAt],
  )
  return (result.rowCount || 0) > 0
}

export async function failReminder(client: PoolClient, options: { id: number; token: string; attempts: number }) {
  await client.query(
    `UPDATE inquiries
        SET reminder_lease_until = NULL,
            reminder_token = NULL,
            reminder_next_attempt_at = CASE WHEN $3::int >= 2
              THEN now() + make_interval(secs => LEAST(30 * power(2, $3::int - 2), 900)::double precision)
              ELSE NULL END
      WHERE id = $1 AND reminder_token = $2`,
    [options.id, options.token, options.attempts],
  )
}

export async function releaseReminder(client: PoolClient, id: number, token: string) {
  await client.query(
    'UPDATE inquiries SET reminder_lease_until = NULL, reminder_token = NULL WHERE id = $1 AND reminder_token = $2',
    [id, token],
  )
}

export async function reminderBacklog(client: PoolClient, maxAttempts = MAX_NOTIFICATION_ATTEMPTS) {
  const result = await client.query<{ pending: string; exhausted: string; oldest: Date | null }>(
    `SELECT count(*) FILTER (WHERE COALESCE(i.reminder_attempts, 0) < $1) AS pending,
            count(*) FILTER (WHERE COALESCE(i.reminder_attempts, 0) >= $1) AS exhausted,
            min(i.follow_up_at) AS oldest
       FROM inquiries i WHERE ${unsentReminder} AND i.follow_up_at <= now()`,
    [maxAttempts],
  )
  const row = result.rows[0]
  return {
    pending: Number(row?.pending || 0),
    exhausted: Number(row?.exhausted || 0),
    oldestMinutes: row?.oldest ? Math.max(0, Math.round((Date.now() - new Date(row.oldest).getTime()) / 60000)) : null,
  }
}
