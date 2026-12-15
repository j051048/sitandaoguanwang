import { getPayload } from 'payload'
import config from '@payload-config'
import { PUBLISH_COLLECTIONS } from '@/lib/publish-collections'
import { withoutArrayRowIds } from '@/lib/duplicate-product'
import { changeImageIds, versionChanges } from '@/lib/version-diff'
import { writeAuditLog } from '@/cms/operations'
import type { User } from '@/payload-types'

const STAFF = new Set(['admin', 'editor', 'reviewer'])
const COLLECTIONS = new Set<string>(PUBLISH_COLLECTIONS)

async function currentUser(request: Request) {
  const payload = await getPayload({ config })
  const headers = new Headers(request.headers)
  headers.delete('origin')
  headers.delete('referer')
  try {
    const result = await payload.auth({ headers })
    return { payload, user: (result.user as User | null) ?? null }
  } catch {
    return { payload, user: null }
  }
}

export async function GET(request: Request) {
  const url = new URL(request.url)
  const collection = url.searchParams.get('collection') || 'products'
  const id = url.searchParams.get('id'); const docId = id && /^\d+$/.test(id) ? Number(id) : id
  const versionId = url.searchParams.get('versionId')
  if (!COLLECTIONS.has(collection) || !id) {
    return Response.json({ ok: false, error: '没有找到要查看的内容。' }, { status: 400 })
  }
  const { payload, user } = await currentUser(request)
  if (!user || !STAFF.has(user.role)) {
    return Response.json({ ok: false, error: '登录状态已失效，请重新登录后再试。' }, { status: 401 })
  }

  try {
    const versions = await payload.findVersions({
      collection: collection as 'products',
      where: { parent: { equals: docId } },
      limit: 30,
      depth: 0,
      sort: '-updatedAt',
      overrideAccess: true,
      user,
    })
    const list = versions.docs.map(doc => {
      const version = (doc.version || {}) as unknown as Record<string, unknown>
      return {
        id: doc.id,
        updatedAt: doc.updatedAt,
        status: String(version._status || 'draft'),
        title: String(version.title || '未命名'),
        model: String(version.model || ''),
      }
    })

    let changes = null
    let updatedAt: string | undefined
    if (versionId) {
      const version = await payload.findVersionByID({ collection: collection as 'products', id: versionId, depth: 0, overrideAccess: true })
      if (String(version.parent) !== String(docId)) return Response.json({ error: '该版本不属于这份稿件。' }, { status: 404 })
      const current = await payload.findByID({ collection: collection as 'products', id: docId as string | number, depth: 0, draft: true, overrideAccess: true, user })
      updatedAt = current.updatedAt
      changes = versionChanges((version.version || {}) as unknown as Record<string, unknown>, current as unknown as Record<string, unknown>)
    }
    const media = await thumbs(payload, changes)
    return Response.json({ ok: true, versions: list, changes, updatedAt, media })
  } catch (error) {
    payload.logger.error({ err: error, msg: '[version-history] 读取失败' })
    return Response.json({ ok: false, error: '历史版本暂时读取失败，请稍后刷新页面。' }, { status: 500 })
  }
}

async function thumbs(payload: Awaited<ReturnType<typeof getPayload>>, changes: ReturnType<typeof versionChanges> | null) {
  const ids = changes ? changeImageIds(changes) : []
  if (!ids.length) return {}
  const found = await payload.find({ collection: 'media', where: { id: { in: ids } }, depth: 0, limit: ids.length, overrideAccess: true })
  const map: Record<string, { url: string; alt: string; width?: number; height?: number }> = {}
  for (const doc of found.docs as unknown as Record<string, unknown>[]) {
    const id = Number(doc.id)
    const filename = typeof doc.filename === 'string' ? doc.filename : ''
    map[String(id)] = {
      url: typeof doc.url === 'string' && doc.url ? doc.url : filename ? '/api/media/file/' + filename : '',
      alt: typeof doc.alt === 'string' ? doc.alt : '',
      width: typeof doc.width === 'number' ? doc.width : undefined,
      height: typeof doc.height === 'number' ? doc.height : undefined,
    }
  }
  return map
}

export async function POST(request: Request) {
  const site = request.headers.get('sec-fetch-site')
  if (site && !['same-origin', 'same-site', 'none'].includes(site)) {
    return Response.json({ ok: false, error: '请求来源不被允许。' }, { status: 403 })
  }
  const body = (await request.json().catch(() => null)) as { id?: unknown; versionId?: unknown; updatedAt?: unknown; collection?: unknown } | null
  const id = body?.id
  const versionId = body?.versionId
  if (!id || !versionId) return Response.json({ ok: false, error: '没有找到要恢复的版本。' }, { status: 400 })

  const { payload, user } = await currentUser(request)
  if (!user || !STAFF.has(user.role)) {
    return Response.json({ ok: false, error: '登录状态已失效，请重新登录后再试。' }, { status: 401 })
  }

  const collection = String(body?.collection || 'products')
  if (!COLLECTIONS.has(collection) || typeof body?.updatedAt !== 'string' || !body.updatedAt) {
    return Response.json({ error: '请先查看差异，确认要恢复的版本。' }, { status: 400 })
  }
  try {
    const key = collection as 'products'
    const version = await payload.findVersionByID({ collection: key, id: String(versionId), depth: 0, overrideAccess: true })
    if (String(version.parent) !== String(id)) return Response.json({ error: '该版本不属于这份稿件。' }, { status: 404 })
    const source = withoutArrayRowIds(version.version) as Record<string, unknown>
    for (const field of ['id', 'createdAt', 'updatedAt', 'deletedAt', 'lastEditedBy', 'reviewedBy', 'reviewedAt', 'reviewStatus', 'reviewFingerprint', 'publishAt']) delete source[field]
    const restored = await payload.update({
      collection: key, id: Number(id), draft: true, overrideAccess: false, user,
      context: { restoreDraft: body.updatedAt },
      data: { ...source, _status: 'draft' },
    })
    await writeAuditLog(payload, { user }, {
      action: 'update',
      collection,
      documentId: Number(id),
      label: typeof source.title === 'string' ? source.title : null,
      summary: `恢复历史版本 #${versionId} 为新草稿；原记录 #${id} 不变，线上版本与历史保留，需重新送审`,
    })
    return Response.json({ ok: true, id: restored.id })
  } catch (error) {
    const err = error as { status?: number; message?: string }
    if (err.status && [400, 403, 404, 409].includes(err.status)) return Response.json({ error: err.message }, { status: err.status })
    return Response.json({ error: '恢复失败，请刷新后核对版本和图片。' }, { status: 500 })
  }
}
