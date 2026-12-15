import { measureRequest } from '@/lib/runtime-metrics'
import { selectorEnabled, selectorPath } from '@/lib/school-selector/input'
import { attachmentSchema } from '@/lib/school-selector/schema'
import { reviewAttachment, selectorDigest } from '@/lib/school-selector/submission'
import { currentModels } from '@/lib/school-selector/catalog'
import { randomBytes } from 'node:crypto'
import type { PoolClient } from 'pg'
import { after } from 'next/server'
import { getCMS } from '@/lib/catalog'
import { inquirySchema, inquirySummary } from '@/lib/inquiry-validation'
import { hashIP, notifyInquiry, pool, readLimitedBody } from '@/lib/inquiries'
import { siteURL } from '@/lib/constants'
import { inquiryConfigured, trustedClientIP } from '@/lib/inquiry-config'
const response = (data: object, status: number) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } })
export async function POST(request: Request) {
  return measureRequest('inquiry', () => handle(request))
}

async function handle(request: Request) {
  // 同源校验：既接受配置的站点域名，也接受本次请求实际使用的 Host，
  // 避免部署环境漏配 NEXT_PUBLIC_SITE_URL 时官网表单被自己的 403 拒绝。
  const origin = request.headers.get('origin')
  const host = request.headers.get('host')
  const allowedOrigins = new Set([new URL(siteURL()).origin])
  if (host) {
    allowedOrigins.add(`https://${host}`)
    allowedOrigins.add(`http://${host}`)
  }
  if (!origin || !allowedOrigins.has(origin)) return response({ error: '请求来源无效，请从官网提交。' }, 403)
  if (!request.headers.get('content-type')?.includes('application/json')) return response({ error: '请求格式无效。' }, 415)
  let body
  try { body = await readLimitedBody(request) } catch { return response({ error: '提交内容过大或格式无效。' }, 400) }
  const parsed = inquirySchema.safeParse(body)
  if (!parsed.success) return response({ error: '请检查必填信息、联系方式和需求说明。', fieldErrors: parsed.error.flatten().fieldErrors }, 400)
  const input = parsed.data
  const attachment = attachmentSchema.optional().safeParse((body as {selector?: unknown}).selector)
  if (!attachment.success || (attachment.data && (!['plan','device'].includes(input.mode) || input.intent !== (input.mode==='device'?'support':'solution') ||
      ![selectorPath, '/en'+selectorPath].includes(input.sourcePage)))) {
    return response({ error: '请重新核对选型信息。' }, 400)
  }
  const selection = attachment.data
  let client: PoolClient | undefined
  try {
    if (!inquiryConfigured()) return response({ error: '在线咨询暂不可用，请通过页面上的电话或邮箱联系我们。' }, 503)
    const ipHash = hashIP(trustedClientIP(request.headers))
    const cms = await getCMS()
    client = await pool.connect()
    await client.query('BEGIN')
    // Serialize the idempotency key even when a client retries from another network.
    await client.query('SELECT pg_advisory_xact_lock(hashtext($1))', [`inquiry-request:${input.requestId}`])
    await client.query('SELECT pg_advisory_xact_lock(hashtext($1))', [`inquiry:${ipHash}`])
    const existing = await cms.find({ collection: 'inquiries', where: { requestId: { equals: input.requestId } }, limit: 1, overrideAccess: true })
    if (existing.docs[0]) {
      const doc = existing.docs[0]
      const same = (!selection || doc.sourcePage === input.sourcePage) && (doc.selectorDigest || '') === selectorDigest(selection) && doc.name === input.name && doc.contact === input.contact && doc.message === input.message && doc.intent === input.intent && (doc.mode || 'general') === input.mode && (doc.subject || '') === input.subject && (doc.organization || '') === input.organization && (doc.scenario || '') === input.scenario && (doc.deviceNote || '') === input.deviceNote
      await client.query('COMMIT')
      return same ? response({ reference: doc.reference }, 200) : response({ error: '此请求已提交。请刷新页面后提交新的需求。' }, 409)
    }
    const recent = await cms.count({ collection: 'inquiries', overrideAccess: true, where: { and: [{ ipHash: { equals: ipHash } }, { createdAt: { greater_than: new Date(Date.now() - 3600000).toISOString() } }] } })
    if (recent.totalDocs >= 5) { await client.query('COMMIT'); return response({ error: '提交较频繁，请一小时后重试，或电话联系我们。' }, 429) }
    if (selection && !selectorEnabled) {
      await client.query('COMMIT')
      return response({error:'选型服务已暂停，请取消附带选型信息后咨询。'}, 503)
    }
    const extra = selection ? reviewAttachment(selection,await currentModels()) : {}
    if (!extra) {
      await client.query('COMMIT')
      return response({code:'REVIEW_SELECTION',error:'建议有更新，请重新确认。'}, 409)
    }
    const { consent, website, ...data } = input
    void consent; void website
    const doc = await cms.create({ collection: 'inquiries', overrideAccess: true, data: { ...data, ...extra, summary: inquirySummary(data), sourcePage: data.sourcePage.startsWith('/') ? data.sourcePage : '/contact', reference: `ZHZ-${new Date().toISOString().slice(0, 10).replaceAll('-', '')}-${randomBytes(4).toString('hex').toUpperCase()}`, ipHash, consentAt: new Date().toISOString(), notificationStatus: 'pending' } })
    await client.query('COMMIT')
    after(() => notifyInquiry(doc))
    return response({ reference: doc.reference }, 201)
  } catch (error) {
    if (client) { try { await client.query('ROLLBACK') } catch { /* 连接已失效，忽略 */ } }
    console.error('Inquiry persistence failed', error instanceof Error ? error.name : 'Unknown error')
    return response({ error: '暂时无法保存需求，请稍后重试或电话联系我们。' }, 503)
  } finally { client?.release() }
}
