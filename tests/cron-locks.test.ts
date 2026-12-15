import assert from 'node:assert/strict'
import test from 'node:test'
import { CRON_LOCKS, withCronLock, type LockClient } from '../src/lib/cron-locks'

type Query = { text: string; values?: unknown[] }

function fakeClient(options: { locked?: boolean; released?: boolean; failAcquire?: boolean; failUnlock?: boolean } = {}) {
  const queries: Query[] = []
  const releases: (boolean | Error | undefined)[] = []
  const client: LockClient = {
    async query(text, values) {
      queries.push({ text, values })
      if (text.includes('pg_try_advisory_lock')) {
        if (options.failAcquire) throw new Error('connection reset')
        return { rows: [{ locked: options.locked !== false }] }
      }
      if (options.failUnlock) throw new Error('unlock failed')
      return { rows: [{ released: options.released !== false }] }
    },
    release(destroy) { releases.push(destroy) },
  }
  return { client, queries, releases }
}

test('scheduled jobs use distinct advisory lock keys', () => {
  const values = Object.values(CRON_LOCKS)
  assert.equal(new Set(values).size, values.length)
  assert.notEqual(CRON_LOCKS.followUps, CRON_LOCKS.publish)
  assert.notEqual(CRON_LOCKS.notifications, CRON_LOCKS.followUps)
})

test('a run that cannot take the lock does no work and returns the connection', async () => {
  const { client, releases } = fakeClient({ locked: false })
  let ran = false
  const outcome = await withCronLock(client, 'followUps', async () => { ran = true })
  assert.deepEqual(outcome, { ran: false })
  assert.equal(ran, false)
  assert.deepEqual(releases, [undefined])
})

test('a successful run releases the lock before the connection returns', async () => {
  const { client, queries, releases } = fakeClient()
  const outcome = await withCronLock(client, 'publish', async () => 'done')
  assert.deepEqual(outcome, { ran: true, value: 'done' })
  assert.equal(queries[0].text.includes('pg_try_advisory_lock'), true)
  assert.equal(queries[1].text.includes('pg_advisory_unlock'), true)
  assert.deepEqual(queries[0].values, [CRON_LOCKS.publish])
  assert.deepEqual(releases, [undefined])
})

test('a run that throws still unlocks and propagates the error', async () => {
  const { client, queries, releases } = fakeClient()
  await assert.rejects(withCronLock(client, 'notifications', async () => { throw new Error('boom') }), /boom/)
  assert.equal(queries.some(query => query.text.includes('pg_advisory_unlock')), true)
  assert.deepEqual(releases, [undefined])
})

test('an unreleased lock destroys the connection instead of pooling it', async () => {
  const { client, releases } = fakeClient({ released: false })
  await withCronLock(client, 'followUps', async () => 'ok')
  assert.deepEqual(releases, [true])
})

test('unlock errors destroy the connection but do not hide the run result', async () => {
  const { client, releases } = fakeClient({ failUnlock: true })
  const outcome = await withCronLock(client, 'followUps', async () => 'ok')
  assert.deepEqual(outcome, { ran: true, value: 'ok' })
  assert.deepEqual(releases, [true])
})

test('acquire errors destroy the connection and propagate', async () => {
  const { client, releases } = fakeClient({ failAcquire: true })
  await assert.rejects(withCronLock(client, 'publish', async () => 'never'), /connection reset/)
  assert.deepEqual(releases, [true])
})
