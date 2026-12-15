/** Self-hosted retry loop. The endpoint owns locking, retry limits and idempotency. */
export function startNotificationScheduler(baseURL, env = process.env) {
  if (!env.INQUIRY_WEBHOOK_URL || !env.CRON_SECRET) return () => {}
  const stops = ['notifications', 'follow-ups'].map(job => schedule(baseURL, env.CRON_SECRET, job))
  return () => stops.forEach(stop => stop())
}

// Keep independent timers so a slow retry cannot delay a scheduled follow-up.
function schedule(baseURL, secret, job) {
  let busy = false
  let stopped = false
  let active
  async function tick() {
    if (busy || stopped) return
    busy = true
    active = new AbortController()
    const timeout = setTimeout(() => active?.abort(), 45_000)
    try {
      const response = await fetch(new URL(`/api/cron/${job}`, baseURL), {
        headers: { Authorization: `Bearer ${secret}` },
        signal: active.signal,
        redirect: 'error',
      })
      if (!response.ok) console.error(`[${job}] Endpoint returned ${response.status}; next attempt in two minutes.`)
    } catch { if (!stopped) console.error(`[${job}] Endpoint unavailable; next attempt in two minutes.`) }
    finally { clearTimeout(timeout); active = undefined; busy = false }
  }
  const first = setTimeout(tick, 10_000)
  const interval = setInterval(tick, 120_000)
  first.unref()
  interval.unref()
  console.log(`[${job}] Automatic checks enabled (every two minutes).`)
  return () => { stopped = true; clearTimeout(first); clearInterval(interval); active?.abort() }
}
