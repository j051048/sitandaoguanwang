export type AnalyticsProvider = 'plausible' | 'umami'

export type AnalyticsSummary = {
  configured: boolean
  ok: boolean
  provider?: AnalyticsProvider
  visitors?: number
  pageviews?: number
  periodLabel: string
  timezone: string
  rangeStart: string
  rangeEnd: string
  updatedAt: string
  missing?: string[]
  error?: string
}

const DAYS = 7

export function analyticsRange(now = new Date()) {
  const end = now
  const start = new Date(end.getTime() - DAYS * 86_400_000)
  return { start, end, startISO: start.toISOString(), endISO: end.toISOString() }
}

export function parsePlausible(payload: unknown): { visitors: number; pageviews: number } | null {
  const results = (payload as { results?: Record<string, { value?: unknown }> })?.results
  if (!results) return null
  const visitors = Number(results.visitors?.value)
  const pageviews = Number(results.pageviews?.value)
  if (!Number.isFinite(visitors) || !Number.isFinite(pageviews)) return null
  return { visitors, pageviews }
}

export function parseUmami(payload: unknown): { visitors: number; pageviews: number } | null {
  const data = payload as { visitors?: unknown; pageviews?: unknown }
  const visitors = Number(data?.visitors)
  const pageviews = Number(data?.pageviews)
  if (!Number.isFinite(visitors) || !Number.isFinite(pageviews)) return null
  return { visitors, pageviews }
}

/**
 * Reads a real analytics provider. No provider is invented when configuration is
 * absent; the dashboard then shows exactly what must be configured.
 */
export async function getAnalyticsSummary(env = process.env, now = new Date()): Promise<AnalyticsSummary> {
  const provider = env.ANALYTICS_PROVIDER as AnalyticsProvider | undefined
  const siteId = env.ANALYTICS_SITE_ID
  const token = env.ANALYTICS_API_TOKEN
  const timezone = env.ANALYTICS_TIMEZONE || 'Asia/Shanghai'
  const { startISO, endISO } = analyticsRange(now)
  const base: AnalyticsSummary = {
    configured: false, ok: false, provider, periodLabel: '最近 7 天', timezone,
    rangeStart: startISO, rangeEnd: endISO, updatedAt: now.toISOString(),
  }
  if (provider !== 'plausible' && provider !== 'umami') {
    return { ...base, missing: ['ANALYTICS_PROVIDER（plausible 或 umami）', 'ANALYTICS_SITE_ID', 'ANALYTICS_API_TOKEN'] }
  }
  if (!siteId || !token) {
    return { ...base, configured: true, missing: [!siteId && 'ANALYTICS_SITE_ID', !token && 'ANALYTICS_API_TOKEN'].filter(Boolean) as string[] }
  }
  const origin = env.ANALYTICS_API_URL || (provider === 'plausible' ? 'https://plausible.io' : '')
  if (!origin) return { ...base, configured: true, missing: ['ANALYTICS_API_URL（Umami 自托管实例地址）'] }

  try {
    let url: URL
    let headers: Record<string, string>
    if (provider === 'plausible') {
      url = new URL('/api/v1/stats/aggregate', origin)
      url.searchParams.set('site_id', siteId)
      url.searchParams.set('period', '7d')
      url.searchParams.set('metrics', 'visitors,pageviews')
      headers = { Authorization: `Bearer ${token}` }
    } else {
      url = new URL(`/api/websites/${encodeURIComponent(siteId)}/stats`, origin)
      url.searchParams.set('startAt', String(new Date(startISO).getTime()))
      url.searchParams.set('endAt', String(new Date(endISO).getTime()))
      headers = { 'x-umami-api-key': token }
    }
    const response = await fetch(url, { headers, cache: 'no-store', signal: AbortSignal.timeout(8_000) })
    if (!response.ok) return { ...base, configured: true, error: `统计服务返回 HTTP ${response.status}` }
    const parsed = provider === 'plausible' ? parsePlausible(await response.json()) : parseUmami(await response.json())
    if (!parsed) return { ...base, configured: true, error: '统计服务返回的数据格式无法识别' }
    return { ...base, configured: true, ok: true, ...parsed, updatedAt: new Date().toISOString() }
  } catch {
    return { ...base, configured: true, error: '统计服务暂时无法连接' }
  }
}
