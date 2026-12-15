import { connection } from 'next/server'
import { getPayload } from 'payload'
import config from '@/payload.config'
import { summarizeRum } from '@/lib/rum'
import { readRumRows } from '@/lib/rum-store'


export async function GET(request: Request) {
  await connection()
  const payload = await getPayload({ config })
  const auth = await payload.auth({ headers: request.headers })
  if (!auth.user) return Response.json({ error: '需要登录' }, { status: 401 })
  const url = new URL(request.url)
  const days = Math.min(30, Math.max(1, Number.parseInt(url.searchParams.get('days') || '7', 10) || 7))
  try {
    const rows = await readRumRows(days)
    const summary = summarizeRum(rows)
    return Response.json({ days, total: rows.length, summary, targets: '良好线 LCP≤2.5s / INP≤200ms / CLS≤0.1；内部目标 2s / 150ms / 0.05' })
  } catch {
    return Response.json({ days, total: 0, summary: [], unavailable: '采样表暂不可用，可能是尚未执行迁移。' })
  }
}
