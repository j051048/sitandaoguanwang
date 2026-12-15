import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'

import { PUBLISH_COLLECTIONS } from '@/lib/publish-collections'
const COLLECTIONS = new Set<string>(PUBLISH_COLLECTIONS)

export async function POST(request: Request) {
  const payload = await getPayload({ config })
  const auth = await payload.auth({ headers: request.headers })
  if (!auth.user) return NextResponse.json({ error: '请先登录。' }, { status: 401 })
  const role = (auth.user as { role?: string }).role
  if (role !== 'admin' && role !== 'reviewer') {
    return NextResponse.json({ error: '只有审核员或管理员可以处理稿件。' }, { status: 403 })
  }

  let body: { collection?: unknown; id?: unknown; action?: unknown; note?: unknown; updatedAt?: unknown; fingerprint?: unknown }
  try { body = await request.json() as typeof body } catch { return NextResponse.json({ error: '请求格式无效。' }, { status: 400 }) }

  const collection = String(body.collection || '')
  const id = Number(body.id)
  const action = String(body.action || '')
  const note = String(body.note || '').trim()
  if (!COLLECTIONS.has(collection)) return NextResponse.json({ error: '内容类型无效。' }, { status: 400 })
  if (!Number.isInteger(id) || id < 1) return NextResponse.json({ error: '内容 ID 无效。' }, { status: 400 })
  if (action !== 'approve' && action !== 'return') return NextResponse.json({ error: '审核动作无效。' }, { status: 400 })
  if (action === 'return' && !note) return NextResponse.json({ error: '退回时请写清楚需要改什么。' }, { status: 400 })

  const doc = await payload.findByID({
    collection: collection as 'products',
    id,
    draft: true,
    depth: 0,
    overrideAccess: false,
    user: auth.user,
  }).catch(() => null)
  if (!doc) return NextResponse.json({ error: '稿件不存在或无权查看。' }, { status: 404 })
  if (!body.updatedAt || doc.updatedAt !== body.updatedAt || (doc.reviewFingerprint ?? null) !== (body.fingerprint ?? null)) {
    return NextResponse.json({ error: '稿件已更新，请刷新审核队列，核对最新内容后再处理。' }, { status: 409 })
  }
  if (doc.reviewStatus !== 'pending') return NextResponse.json({ error: '这份稿件已经处理过，请刷新审核队列。' }, { status: 409 })

  try {
    await payload.update({
      collection: collection as 'products',
      id,
      draft: true,
      depth: 0,
      overrideAccess: false,
      user: auth.user,
      context: { reviewDecision: { updatedAt: doc.updatedAt, fingerprint: doc.reviewFingerprint, approve: action === 'approve', note } },
      data: { _status: 'draft' },
    })
    return NextResponse.json({ ok: true })
  } catch (error) {
    const err = error as { status?: number; message?: string; data?: { errors?: { message?: string }[] } }
    if (err.status && [400, 403, 409].includes(err.status)) {
      return NextResponse.json({ error: err.data?.errors?.[0]?.message || err.message }, { status: err.status })
    }
    console.error('[review] 审核动作失败')
    return NextResponse.json({ error: '操作没有成功，请稍后重试。' }, { status: 500 })
  }
}
