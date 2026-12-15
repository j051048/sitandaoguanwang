import { NextResponse } from 'next/server'
import { randomBytes } from 'node:crypto'
import { getPayload } from 'payload'
import config from '@payload-config'


export async function POST(request: Request) {
  const payload = await getPayload({ config })
  const auth = await payload.auth({ headers: request.headers })
  if (!auth.user) return NextResponse.json({ error: '请先登录。' }, { status: 401 })
  if (auth.user.role !== 'admin') return NextResponse.json({ error: '只有管理员可以把咨询转为线索。' }, { status: 403 })

  let body: { inquiryId?: unknown }
  try { body = await request.json() as { inquiryId?: unknown } } catch { return NextResponse.json({ error: '请求格式无效。' }, { status: 400 }) }
  const inquiryId = Number(body.inquiryId)
  if (!Number.isInteger(inquiryId) || inquiryId < 1) return NextResponse.json({ error: '咨询 ID 无效。' }, { status: 400 })

  const inquiry = await payload.findByID({ collection: 'inquiries', id: inquiryId, depth: 0, overrideAccess: false, user: auth.user }).catch(() => null)
  if (!inquiry) return NextResponse.json({ error: '咨询不存在。' }, { status: 404 })
  const existingId = typeof inquiry.lead === 'object' && inquiry.lead ? inquiry.lead.id : typeof inquiry.lead === 'number' ? inquiry.lead : null
  if (existingId) {
    const existing = await payload.findByID({ collection: 'leads', id: existingId, depth: 0, overrideAccess: true }).catch(() => null)
    return NextResponse.json({ leadId: existingId, reference: existing?.reference || null, existing: true })
  }

  const now = new Date().toISOString()
  const reference = `LEAD-${now.slice(0, 10).replaceAll('-', '')}-${randomBytes(4).toString('hex').toUpperCase()}`
  try {
    const lead = await payload.create({
      collection: 'leads',
      overrideAccess: true,
      user: auth.user,
      data: {
        inquiry: inquiry.id, reference, name: inquiry.name || '（未填写姓名）', contact: inquiry.contact,
        organization: inquiry.organization || undefined, subject: inquiry.subject || undefined,
        message: inquiry.message || '', status: 'new', convertedAt: now, convertedBy: auth.user.id,
      },
    })
    await payload.update({
      collection: 'inquiries', id: inquiry.id, user: auth.user, overrideAccess: false,
      data: { lead: lead.id, convertedAt: now },
    })
    return NextResponse.json({ leadId: lead.id, reference, existing: false }, { status: 201 })
  } catch (error) {
    const again = await payload.findByID({ collection: 'inquiries', id: inquiryId, depth: 0, overrideAccess: false, user: auth.user }).catch(() => null)
    const leadAgain = again && (typeof again.lead === 'object' && again.lead ? again.lead.id : typeof again.lead === 'number' ? again.lead : null)
    if (leadAgain) {
      const existing = await payload.findByID({ collection: 'leads', id: leadAgain, depth: 0, overrideAccess: true }).catch(() => null)
      return NextResponse.json({ leadId: leadAgain, reference: existing?.reference || null, existing: true })
    }
    console.error('[leads] 咨询转线索失败', error instanceof Error ? error.message : 'unknown')
    return NextResponse.json({ error: '转入失败，请稍后重试或联系管理员。' }, { status: 500 })
  }
}
