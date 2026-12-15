/**
 * 真实用户性能监测（B06）：只收汇总所需的最小字段，且默认关闭。
 * 路由模板在客户端先脱敏再上报，服务端二次校验，任何查询串、路径参数都不会落库。
 */
export const RUM_METRICS = ['LCP', 'INP', 'CLS'] as const
export type RumMetric = (typeof RUM_METRICS)[number]
export type RumDevice = 'desktop' | 'mobile' | 'tablet' | 'unknown'

export const RUM_TARGETS: Record<RumMetric, { good: number; target: number; unit: string }> = {
  LCP: { good: 2500, target: 2000, unit: 'ms' },
  INP: { good: 200, target: 150, unit: 'ms' },
  CLS: { good: 0.1, target: 0.05, unit: '' },
}

const ROUTE_PREFIXES = [
  '/products/category',
  '/products',
  '/solutions',
  '/support',
  '/cases',
  '/news',
  '/contact',
  '/about',
  '/search',
  '/compare',
  '/en',
]

const maskSegment = (segment: string) => (/^[0-9a-f]{8,}$/i.test(segment) || /^\d+$/.test(segment) ? '#' : segment)

/** 把具体地址折叠成路由模板：去掉查询串、哈希与具体记录标识。 */
export function routeTemplate(input: string): string {
  const path = (input.split('?')[0] || '/').split('#')[0] || '/'
  const clean = path.startsWith('/') ? path : `/${path}`
  if (clean === '/') return '/'
  const prefix = ROUTE_PREFIXES.find((item) => clean === item || clean.startsWith(`${item}/`))
  const segments = clean.split('/').filter(Boolean).slice(0, 5)
  const masked = segments.map((segment, index) => (prefix && index < prefix.split('/').filter(Boolean).length ? segment : maskSegment(segment)))
  return `/${masked.join('/')}`.slice(0, 120)
}

export type RumSample = { metric: RumMetric; value: number; route: string; device: RumDevice }

const LIMITS: Record<RumMetric, [number, number]> = { LCP: [0, 60_000], INP: [0, 60_000], CLS: [0, 10] }
const devices: ReadonlyArray<RumDevice> = ['desktop', 'mobile', 'tablet', 'unknown']

export function parseRumSample(body: unknown): RumSample | null {
  if (!body || typeof body !== 'object') return null
  const input = body as { metric?: unknown; value?: unknown; route?: unknown; device?: unknown }
  if (typeof input.metric !== 'string' || !RUM_METRICS.includes(input.metric as RumMetric)) return null
  if (typeof input.value !== 'number' || !Number.isFinite(input.value)) return null
  const [min, max] = LIMITS[input.metric as RumMetric]
  if (input.value < min || input.value > max) return null
  if (typeof input.route !== 'string' || !input.route.startsWith('/') || input.route.length > 120) return null
  const device: RumDevice = typeof input.device === 'string' && devices.includes(input.device as RumDevice) ? (input.device as RumDevice) : 'unknown'
  return { metric: input.metric as RumMetric, value: input.value, route: routeTemplate(input.route), device }
}

export function percentile(values: number[], p: number): number | null {
  if (!values.length) return null
  const sorted = [...values].sort((a, b) => a - b)
  const index = (sorted.length - 1) * p
  const lower = Math.floor(index)
  const upper = Math.ceil(index)
  if (lower === upper) return sorted[lower]
  const weight = index - lower
  return sorted[lower] * (1 - weight) + sorted[upper] * weight
}

export type RumSummary = {
  metric: RumMetric
  device: RumDevice
  samples: number
  p50: number | null
  p75: number | null
  enough: boolean
  rating: 'good' | 'target' | 'needs-work' | 'unknown'
}

/** 样本少于 20 条时只报“样本不足”，绝不把模拟值当成真实分。 */
export function summarizeRum(rows: RumSample[], minSamples = 20): RumSummary[] {
  const groups = new Map<string, number[]>()
  for (const row of rows) {
    const key = `${row.metric}|${row.device}`
    const list = groups.get(key) || []
    list.push(row.value)
    groups.set(key, list)
  }
  const out: RumSummary[] = []
  for (const metric of RUM_METRICS) {
    for (const device of devices) {
      const values = groups.get(`${metric}|${device}`) || []
      if (!values.length) continue
      const p50 = percentile(values, 0.5)
      const p75 = percentile(values, 0.75)
      const enough = values.length >= minSamples
      const target = RUM_TARGETS[metric]
      const rating: RumSummary['rating'] = !enough || p75 === null ? 'unknown' : p75 <= target.target ? 'target' : p75 <= target.good ? 'good' : 'needs-work'
      out.push({ metric, device, samples: values.length, p50, p75, enough, rating })
    }
  }
  return out
}
