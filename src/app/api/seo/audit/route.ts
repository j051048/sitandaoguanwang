import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'
import { allowedAuditUrl, runSeoAudit } from '@/lib/seo-audit'

export const maxDuration = 60

async function staff(request: Request) {
  const payload = await getPayload({ config })
  const auth = await payload.auth({ headers: request.headers })
  return { payload, user: auth.user }
}

export async function GET(request: Request) {
  const { payload, user } = await staff(request)
  if (!user) return NextResponse.json({ error: '请先登录。' }, { status: 401 })
  const result = await payload.find({ collection: 'seo-audits', sort: '-createdAt', limit: 8, depth: 0, overrideAccess: false, user })
  return NextResponse.json({ audits: result.docs })
}

export async function POST(request: Request) {
  const { payload, user } = await staff(request)
  if (!user || !['admin', 'editor', 'reviewer'].includes(String(user.role))) return NextResponse.json({ error: '需要后台员工权限。' }, { status: 403 })
  let body: { urls?: unknown } = {}
  try { body = await request.json() as { urls?: unknown } } catch { /* 允许空 body，检查默认代表页 */ }
  const urls = Array.isArray(body.urls) ? body.urls.filter((value): value is string => typeof value === 'string').slice(0, 8) : undefined
  if (urls?.some(value => !allowedAuditUrl(value))) return NextResponse.json({ error: '只能检查本站地址。' }, { status: 400 })
  if (urls?.some(value => new URL(value).pathname === '/api/seo/fixture') && user.role !== 'admin') return NextResponse.json({ error: '测试页只允许管理员诊断。' }, { status: 403 })
  const report = await runSeoAudit(urls)
  let storedId: number | string | null = null
  try {
    const stored = await payload.create({
      collection: 'seo-audits', overrideAccess: true,
      data: { status: report.status, siteUrl: report.siteUrl, durationMs: report.durationMs, results: report.results, user: user.id },
    })
    storedId = stored.id
  } catch (error) {
    console.error('[seo] 检查记录保存失败', error instanceof Error ? error.message : 'unknown')
  }
  return NextResponse.json({ ...report, storedId })
}
