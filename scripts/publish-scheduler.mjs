/** Self-hosted scheduled-publish loop. Endpoint owns the advisory lock and idempotency. */
export function startPublishScheduler(baseURL, env = process.env) {
  if (env.SCHEDULED_PUBLISH_ENABLED !== 'true' || !env.CRON_SECRET) return () => {}
  let busy = false
  let stopped = false
  let active
  async function tick() {
    if (busy || stopped) return
    busy = true
    active = new AbortController()
    const timeout = setTimeout(() => active?.abort(), 45_000)
    try {
      const response = await fetch(new URL('/api/cron/publish', baseURL), {
        headers: { Authorization: `Bearer ${env.CRON_SECRET}` },
        signal: active.signal,
      })
      if (!response.ok) console.error(`[publish] Scheduler endpoint returned ${response.status}; next attempt in one minute.`)
    } catch { if (!stopped) console.error('[publish] Scheduler endpoint unavailable; next attempt in one minute.') }
    finally { clearTimeout(timeout); active = undefined; busy = false }
  }
  const first = setTimeout(tick, 15_000)
  const interval = setInterval(tick, 60_000)
  first.unref()
  interval.unref()
  console.log('[publish] Scheduled publishing enabled (checked every minute).')
  return () => { stopped = true; clearTimeout(first); clearInterval(interval); active?.abort() }
}
