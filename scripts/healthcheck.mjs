const base = process.env.HEALTHCHECK_URL || process.env.NEXT_PUBLIC_SITE_URL

async function alert(message) {
  if (!process.env.ALERT_WEBHOOK_URL) return
  try {
    await fetch(process.env.ALERT_WEBHOOK_URL, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: message, source: 'zhz-website' }),
      signal: AbortSignal.timeout(8_000),
    })
  } catch { console.error('Alert webhook delivery failed') }
}

async function main() {
  if (!base) {
    console.error('HEALTHCHECK_URL or NEXT_PUBLIC_SITE_URL is required')
    process.exitCode = 2
    return
  }
  const url = new URL('/api/health', base)
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(10_000) })
    const body = await response.text()
    if (response.ok) {
      console.log(`Health OK ${url} (${body.slice(0, 300)})`)
      process.exitCode = 0
      return
    }
    await alert(`Health check failed: HTTP ${response.status} at ${url}`)
    console.error(`Health failed HTTP ${response.status}: ${body.slice(0, 300)}`)
    process.exitCode = 1
  } catch (error) {
    await alert(`Health check unreachable: ${url}`)
    console.error(error instanceof Error ? error.message : 'Health check failed')
    process.exitCode = 1
  }
}

await main()
