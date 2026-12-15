import { measureRequest, sharedPool } from '@/lib/runtime-metrics'
import { NextResponse } from 'next/server'
import config from '@payload-config'
import { getPayload } from 'payload'
import { collectDiagnostics, versionOf } from '@/lib/diagnostics'


const noStore = { 'Cache-Control': 'no-store' }

/**
 * 公开健康检查：只给状态、数据库可用性、版本与延迟，不暴露库名、SQL、积压明细。
 * ?detail=1 需要登录后台员工，返回 C04 的完整诊断。
 */
export async function GET(request: Request) {
  return measureRequest('health', () => handle(request))
}

async function handle(request: Request) {
  const started = Date.now()
  const timestamp = new Date().toISOString()
  const detail = new URL(request.url).searchParams.get('detail') === '1'

  if (detail) {
    try {
      const payload = await getPayload({ config })
      const auth = await payload.auth({ headers: request.headers })
      if (!auth.user) return NextResponse.json({ error: '请先登录后台。' }, { status: 401, headers: noStore })
    } catch {
      return NextResponse.json({ error: '登录状态读取失败。' }, { status: 503, headers: noStore })
    }
    const diagnostics = await collectDiagnostics()
    return NextResponse.json(diagnostics, { headers: noStore })
  }

  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ status: 'down', checks: { database: 'not_configured' }, timestamp, version: versionOf() }, { status: 503, headers: noStore })
  }
  const pool = sharedPool('health')
  try {
    await pool.query('SELECT 1')
    return NextResponse.json({
      status: 'ok',
      checks: { database: 'ok' },
      timestamp,
      latencyMs: Date.now() - started,
      version: versionOf(),
    }, { headers: noStore })
  } catch {
    return NextResponse.json({ status: 'down', checks: { database: 'unreachable' }, timestamp, latencyMs: Date.now() - started, version: versionOf() }, { status: 503, headers: noStore })
  }
}
