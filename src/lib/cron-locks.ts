/**
 * PostgreSQL advisory-lock keys for scheduled work.
 *
 * Two different jobs that share a key silently skip each other's runs: the second
 * one sees "busy" and returns as if there were nothing to do. Keep every key in
 * this map, never inline a literal in a route, and never reuse a value.
 *
 * The numbers are arbitrary but permanent. Changing a key while a run is in flight
 * could let two workers process the same queue at once, so treat them as data.
 */
export const CRON_LOCKS = {
  notifications: 76134412,
  followUps: 76134413,
  publish: 76134416,
} as const

export type CronTask = keyof typeof CRON_LOCKS

export type LockClient = {
  query: (text: string, values?: unknown[]) => Promise<{ rows: { locked?: boolean; released?: boolean }[] }>
  release: (destroy?: boolean | Error) => void
}

export type LockOutcome<T> = { ran: true; value: T } | { ran: false }

/**
 * Run `run` while holding a session-scoped advisory lock on `client`.
 *
 * The lock is released before the connection returns to the pool. When the unlock
 * cannot be confirmed the connection is destroyed instead of being reused: a pooled
 * connection that still holds the lock would block every later run of that job.
 * `run` may throw or return early; both paths unlock.
 */
export async function withCronLock<T>(client: LockClient, task: CronTask, run: () => Promise<T>): Promise<LockOutcome<T>> {
  const key = CRON_LOCKS[task]
  let acquired
  try {
    acquired = await client.query('SELECT pg_try_advisory_lock($1) AS locked', [key])
  } catch (error) {
    client.release(true)
    throw error
  }
  if (!acquired.rows[0]?.locked) {
    client.release()
    return { ran: false }
  }
  try {
    return { ran: true, value: await run() }
  } finally {
    let released = false
    try {
      const result = await client.query('SELECT pg_advisory_unlock($1) AS released', [key])
      released = Boolean(result.rows[0]?.released)
    } catch {
      released = false
    }
    client.release(released ? undefined : true)
  }
}
