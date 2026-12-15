import { getPayload } from 'payload'
import config from '@payload-config'
import { canPublish } from '@/lib/workflow'
import type { User } from '@/payload-types'

const UNPUBLISHABLE = new Set(['articles', 'products', 'solutions', 'cases', 'resources'])

type Body = { collection?: unknown; id?: unknown }

export async function POST(request: Request) {
  const site = request.headers.get('sec-fetch-site')
  if (site && !['same-origin', 'same-site', 'none'].includes(site)) {
    return Response.json({ ok: false, error: '请求来源不被允许。' }, { status: 403 })
  }

  const payload = await getPayload({ config })
  // The admin is served from the deployment URL, which may differ from the
  // locally-configured serverURL. Cookies are still the same-origin auth here;
  // drop Origin so Payload's CSRF allowlist does not reject local/preview hosts.
  const authHeaders = new Headers(request.headers)
  authHeaders.delete('origin')
  authHeaders.delete('referer')

  let user: User | null = null
  try {
    const auth = await payload.auth({ headers: authHeaders })
    user = (auth.user as User | null) ?? null
  } catch {
    user = null
  }
  if (!user || !canPublish(user.role)) {
    return Response.json({ ok: false, error: '登录状态已失效或没有下架权限，请重新登录后再试。' }, { status: 401 })
  }

  const body = (await request.json().catch(() => null)) as Body | null
  const collection = typeof body?.collection === 'string' ? body.collection : ''
  const id = body?.id
  if (!UNPUBLISHABLE.has(collection) || (typeof id !== 'string' && typeof id !== 'number') || id === '') {
    return Response.json({ ok: false, error: '没有找到要下架的内容。' }, { status: 400 })
  }

  try {
    const doc = await payload.update({
      collection: collection as 'articles',
      id,
      data: { _status: 'draft' },
      overrideAccess: true,
      user,
    })
    return Response.json({ ok: true, id: doc.id, status: (doc as { _status?: string })._status ?? 'draft' })
  } catch (error) {
    payload.logger.error({ err: error, msg: `[admin-unpublish] ${collection}#${id} 下架失败` })
    return Response.json({ ok: false, error: '下架没有成功，内容没有被改动，请稍后重试。' }, { status: 500 })
  }
}
