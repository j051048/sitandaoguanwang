import assert from 'node:assert/strict'
import test from 'node:test'
import type { PoolClient } from 'pg'
import {
  claimNotification, claimReminder, completeReminder, notificationBacklog, releaseNotification,
  releaseReminder, reminderBacklog, retryDelaySeconds, saveNotificationState, selectNotificationBatch,
  selectReminderBatch, REMINDER_BATCH,
} from '../src/lib/notification-queue'
import { MAX_NOTIFICATION_ATTEMPTS } from '../src/lib/inquiry-notifications'

type Query = { text: string; values?: unknown[] }

function fakeClient(rows: unknown[] = [], rowCount = 1) {
  const queries: Query[] = []
  const client = {
    async query(text: string, values?: unknown[]) {
      queries.push({ text, values })
      return { rows, rowCount }
    },
  } as unknown as PoolClient
  return { client, queries }
}

test('retry backoff keeps the first retry immediate and caps at fifteen minutes', () => {
  assert.equal(retryDelaySeconds(0), 0)
  assert.equal(retryDelaySeconds(1), 0)
  assert.equal(retryDelaySeconds(2), 30)
  assert.equal(retryDelaySeconds(3), 60)
  assert.equal(retryDelaySeconds(4), 120)
  assert.equal(retryDelaySeconds(6), 480)
  assert.equal(retryDelaySeconds(7), 900)
  assert.equal(retryDelaySeconds(20), 900)
})

test('the notification batch is paginated, bounded by attempts and excludes handled rows', async () => {
  const { client, queries } = fakeClient([{ id: '5' }, { id: '9' }])
  const ids = await selectNotificationBatch(client, { limit: 10, exclude: [3] })
  assert.deepEqual(ids, [5, 9])
  const query = queries[0]
  assert.match(query.text, /notification_status IN \('pending','failed'\)/)
  assert.match(query.text, /COALESCE\(notification_attempts, 0\) < \$1/)
  assert.match(query.text, /NOT \(id = ANY\(\$3::int\[\]\)\)/)
  assert.match(query.text, /LIMIT \$2/)
  assert.deepEqual(query.values, [MAX_NOTIFICATION_ATTEMPTS, 10, [3]])
})

test('claiming a notification stores a token and reports a lost race as null', async () => {
  const empty = fakeClient([])
  assert.equal(await claimNotification(empty.client, 7, 'token-a'), null)
  assert.match(empty.queries[0].text, /notification_token = \$2/)
  assert.match(empty.queries[0].text, /notification_lease_until IS NULL OR notification_lease_until <= now\(\)/)
  assert.deepEqual(empty.queries[0].values, [7, 'token-a', MAX_NOTIFICATION_ATTEMPTS])

  const won = fakeClient([{ id: 7, reference: 'ZHZ-20260501-ABCDEF12' }])
  assert.deepEqual(await claimNotification(won.client, 7, 'token-a'), { id: 7, reference: 'ZHZ-20260501-ABCDEF12' })
})

test('a pending write-back renews the lease while a terminal write-back clears it', async () => {
  const { client, queries } = fakeClient([])
  const attempts = 2
  await saveNotificationState(client, { id: 7, token: 'token-a', status: 'pending', attempts, nextAttemptAt: null })
  const sql = queries[0].text
  assert.match(sql, /CASE WHEN \$3 = 'pending' THEN now\(\) \+ interval '90 seconds' ELSE NULL END/)
  assert.match(sql, /CASE WHEN \$3 = 'pending' THEN notification_token ELSE NULL END/)
  assert.match(sql, /notification_next_attempt_at = \$5::timestamptz/)
  assert.match(sql, /WHERE id = \$1 AND notification_token = \$2/)
  assert.deepEqual(queries[0].values, [7, 'token-a', 'pending', attempts, null])
  // A lost lease reports failure so the caller stops before sending anything.
  const lost = fakeClient([], 0)
  assert.equal(await saveNotificationState(lost.client, { id: 7, token: 'token-a', status: 'sent', attempts }), false)
})

test('releasing a claim only clears the row that still matches the token', async () => {
  const { client, queries } = fakeClient([])
  await releaseNotification(client, 11, 'token-b')
  assert.match(queries[0].text, /notification_lease_until = NULL, notification_token = NULL/)
  assert.match(queries[0].text, /WHERE id = \$1 AND notification_token = \$2/)
  assert.deepEqual(queries[0].values, [11, 'token-b'])
})

test('backlog counts only rows that still need delivery and reports the oldest age', async () => {
  const oldest = new Date(Date.now() - 30 * 60000)
  const { client } = fakeClient([{ pending: '3', exhausted: '2', oldest }])
  const backlog = await notificationBacklog(client)
  assert.equal(backlog.pending, 3)
  assert.equal(backlog.exhausted, 2)
  assert.equal(backlog.oldestMinutes, 30)
  assert.equal((await notificationBacklog(fakeClient([{ pending: '0', exhausted: '0', oldest: null }]).client)).oldestMinutes, null)
  assert.equal((await notificationBacklog(fakeClient([]).client)).pending, 0)
})

test('reminder batches only take scheduled, unfinished rows and respect the cutoff', async () => {
  const cutoff = new Date('2026-05-01T00:00:00Z')
  const { client, queries } = fakeClient([{ id: '12' }])
  const ids = await selectReminderBatch(client, { cutoff })
  assert.deepEqual(ids, [12])
  const sql = queries[0].text
  assert.match(sql, /status IN \('new','working'\)/)
  assert.match(sql, /outcome IS DISTINCT FROM 'invalid'/)
  assert.match(sql, /follow_up_at <= \$3/)
  assert.match(sql, /i\.reminder_sent_at IS NULL OR i\.reminder_sent_at < i\.follow_up_at/)
  assert.match(sql, /NOT \(i\.id = ANY\(\$4::int\[\]\)\)/)
  assert.deepEqual(queries[0].values, [REMINDER_BATCH, MAX_NOTIFICATION_ATTEMPTS, cutoff, []])
})

test('claiming a reminder consumes an attempt and returns the scheduled time it is about', async () => {
  const followUpAt = new Date('2026-05-01T00:00:00Z')
  const claimed = { id: 4, reference: 'ZHZ-20260501-ABCDEF12', mode: 'device', status: 'working', followUpAt, attempts: 2 }
  const { client, queries } = fakeClient([claimed])
  assert.deepEqual(await claimReminder(client, { id: 4, token: 'token-c', cutoff: new Date() }), claimed)
  assert.match(queries[0].text, /reminder_attempts = COALESCE\(i\.reminder_attempts, 0\) \+ 1/)
  assert.match(queries[0].text, /RETURNING i\.id, i\.reference, i\.mode, i\.status/)
  assert.deepEqual(queries[0].values?.slice(0, 2), [4, 'token-c'])
  const lost = fakeClient([])
  assert.equal(await claimReminder(lost.client, { id: 4, token: 'x', cutoff: new Date() }), null)
})

test('the reminder receipt is refused when the schedule changed while the notice was in flight', async () => {
  const followUpAt = new Date('2026-05-01T00:00:00Z')
  const confirmed = fakeClient([], 1)
  assert.equal(await completeReminder(confirmed.client, { id: 4, token: 'token-c', followUpAt }), true)
  assert.match(confirmed.queries[0].text, /follow_up_at IS NOT DISTINCT FROM \$3::timestamptz/)
  assert.match(confirmed.queries[0].text, /reminder_sent_at = clock_timestamp\(\)/)
  const rescheduled = fakeClient([], 0)
  assert.equal(await completeReminder(rescheduled.client, { id: 4, token: 'token-c', followUpAt }), false)
})

test('releasing a reminder no longer stamps anything', async () => {
  const { client, queries } = fakeClient([])
  await releaseReminder(client, 4, 'token-c')
  assert.match(queries[0].text, /reminder_lease_until = NULL, reminder_token = NULL/)
  assert.deepEqual(queries[0].values, [4, 'token-c'])
  const backlog = await reminderBacklog(fakeClient([{ pending: '1', exhausted: '0', oldest: null }]).client)
  assert.equal(backlog.pending, 1)
})
