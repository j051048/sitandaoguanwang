import { measureRequest } from '@/lib/runtime-metrics'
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
      const same = doc.sourcePage === input.sourcePage && doc.name === input.name && doc.contact === input.contact && doc.message === input.message && doc.intent === input.intent && (doc.mode || 'general') === input.mode && (doc.subject || '') === input.subject && (doc.organization || '') === input.organization && (doc.scenario || '') === input.scenario && (doc.deviceNote || '') === input.deviceNote
      await client.query('COMMIT')
      return same ? response({ reference: doc.reference }, 200) : response({ error: '此请求已提交。请刷新页面后提交新的需求。' }, 409)
    }
    const recent = await cms.count({ collection: 'inquiries', overrideAccess: true, where: { and: [{ ipHash: { equals: ipHash } }, { createdAt: { greater_than: new Date(Date.now() - 3600000).toISOString() } }] } })
    if (recent.totalDocs >= 5) { await client.query('COMMIT'); return response({ error: '提交较频繁，请一小时后重试，或电话联系我们。' }, 429) }
    const { consent, website, ...data } = input
    void consent; void website
    const doc = await cms.create({ collection: 'inquiries', overrideAccess: true, data: { ...data, summary: inquirySummary(data), sourcePage: data.sourcePage.startsWith('/') ? data.sourcePage : '/contact', reference: `SD-${new Date().toISOString().slice(0, 10).replaceAll('-', '')}-${randomBytes(4).toString('hex').toUpperCase()}`, ipHash, consentAt: new Date().toISOString(), notificationStatus: 'pending' } })
    await client.query('COMMIT')
    after(() => notifyInquiry(doc))
    return response({ reference: doc.reference }, 201)
  } catch (error) {
    if (client) { try { await client.query('ROLLBACK') } catch { /* 连接已失效，忽略 */ } }
    console.error('Inquiry persistence failed', error instanceof Error ? error.name : 'Unknown error')
    return response({ error: '暂时无法保存需求，请稍后重试或电话联系我们。' }, 503)
  } finally { client?.release() }
}
