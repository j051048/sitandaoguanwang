import { parseRumSample } from '@/lib/rum'
import { insertRumSample } from '@/lib/rum-store'


/** 采样窗口内的匿名性能数据；默认关闭，只有 NEXT_PUBLIC_RUM=1 时才由前端上报。 */
const buckets = new Map<string, { count: number; resetAt: number }>()
function allow(ip: string) {
  const now = Date.now()
  const bucket = buckets.get(ip)
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(ip, { count: 1, resetAt: now + 60_000 })
    return true
  }
  bucket.count += 1
  return bucket.count <= 60
}

export async function POST(request: Request) {
  if (process.env.NEXT_PUBLIC_RUM !== '1' || request.headers.get('dnt') === '1') return new Response(null, { status: 403 })
  if (request.headers.get('sec-fetch-site') === 'cross-site') return new Response(null, { status: 403 })
  const length = Number(request.headers.get('content-length') || 0)
  if (length > 4096) return new Response(null, { status: 413 })
  const text = await request.text()
  if (text.length > 4096) return new Response(null, { status: 413 })
  let body: unknown
  try {
    body = JSON.parse(text)
  } catch {
    return new Response(null, { status: 400 })
  }
  const sample = parseRumSample(body)
  if (!sample) return new Response(null, { status: 400 })
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local'
  if (!allow(ip)) return new Response(null, { status: 429 })
  try {
    await insertRumSample(sample)
  } catch (error) {
    console.error('[rum] 采样写入失败，已忽略，不影响页面。', error instanceof Error ? error.message : 'unknown')
    return new Response(null, { status: 503 })
  }
  return new Response(null, { status: 204 })
}
