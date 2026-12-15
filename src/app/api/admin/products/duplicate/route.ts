import { getPayload } from 'payload'
import config from '@payload-config'
import { duplicateProductData, duplicateSlugCandidate } from '@/lib/duplicate-product'
import type { Product, User } from '@/payload-types'

type Body = { id?: unknown }

const STAFF = new Set(['admin', 'editor', 'reviewer'])

export async function POST(request: Request) {
  const site = request.headers.get('sec-fetch-site')
  if (site && !['same-origin', 'same-site', 'none'].includes(site)) {
    return Response.json({ ok: false, error: '请求来源不被允许。' }, { status: 403 })
  }

  const payload = await getPayload({ config })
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
  if (!user || !STAFF.has(user.role)) {
    return Response.json({ ok: false, error: '登录状态已失效或没有创建内容的权限，请重新登录后再试。' }, { status: 401 })
  }

  const body = (await request.json().catch(() => null)) as Body | null
  const id = body?.id
  if ((typeof id !== 'string' && typeof id !== 'number') || id === '') {
    return Response.json({ ok: false, error: '没有找到要复制的产品。' }, { status: 400 })
  }

  try {
    const source = await payload.findByID({
      collection: 'products',
      id,
      depth: 0,
      draft: true,
      overrideAccess: true,
      user,
    }) as Product & { slug: string }
    if (!source?.slug) return Response.json({ ok: false, error: '没有找到要复制的产品。' }, { status: 404 })

    let slug = ''
    for (let attempt = 1; attempt <= 20; attempt += 1) {
      const candidate = duplicateSlugCandidate(source.slug, attempt)
      const existing = await payload.find({
        collection: 'products',
        where: { slug: { equals: candidate } },
        limit: 1,
        depth: 0,
        draft: true,
        overrideAccess: true,
        pagination: false,
      })
      if (existing.docs.length === 0) {
        slug = candidate
        break
      }
    }
    if (!slug) return Response.json({ ok: false, error: '副本网址冲突，请稍后重试。' }, { status: 409 })

    const data = duplicateProductData(source, slug) as Record<string, unknown>
    const created = await payload.create({
      collection: 'products',
      data: data as never,
      draft: true,
      overrideAccess: false,
      user,
    })

    payload.logger.info({ msg: `[product-duplicate] ${source.slug} -> ${slug}`, userId: user.id })
    return Response.json({ ok: true, id: created.id, slug })
  } catch (error) {
    payload.logger.error({ err: error, msg: `[product-duplicate] ${id} 复制失败` })
    return Response.json({ ok: false, error: '复制没有成功，原产品没有被改动，请稍后重试。' }, { status: 500 })
  }
}

