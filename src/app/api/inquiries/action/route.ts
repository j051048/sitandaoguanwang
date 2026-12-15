import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'

const STATUS = new Set(['new', 'working', 'done'])

export async function POST(request: Request) {
  const payload = await getPayload({ config })
  const auth = await payload.auth({ headers: request.headers })
  if (!auth.user) return NextResponse.json({ error: '请先登录。' }, { status: 401 })

  let body: { id?: unknown; status?: unknown; owner?: unknown; notes?: unknown }
  try { body = await request.json() as typeof body } catch { return NextResponse.json({ error: '请求格式无效。' }, { status: 400 }) }
  const id = Number(body.id)
  if (!Number.isInteger(id) || id < 1) return NextResponse.json({ error: '咨询 ID 无效。' }, { status: 400 })

  const data: Record<string, unknown> = {}
  if (body.status !== undefined) {
    const status = String(body.status)
    if (!STATUS.has(status)) return NextResponse.json({ error: '跟进状态无效。' }, { status: 400 })
    data.status = status
  }
  if (body.owner !== undefined) data.owner = body.owner ? Number(body.owner) : null
  if (body.notes !== undefined) data.notes = String(body.notes).slice(0, 5000)

  try {
    const doc = await payload.update({
      collection: 'inquiries', id, data, depth: 1,
      overrideAccess: false, user: auth.user,
    })
    return NextResponse.json({ ok: true, doc })
  } catch (error) {
    console.error('[inquiries] 跟进更新失败', error instanceof Error ? error.message : 'unknown')
    return NextResponse.json({ error: '保存失败，请稍后再试。' }, { status: 500 })
  }
}
