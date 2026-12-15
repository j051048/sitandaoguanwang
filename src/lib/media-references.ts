import { APIError, type Payload } from 'payload'

/** A04：删除前检查素材引用，避免“一删就把别的页面弄花”。 */
export const MEDIA_REFERENCE_COLLECTIONS = ['products', 'solutions', 'articles', 'cases', 'home-highlights', 'resources'] as const

export const MEDIA_REFERENCE_LABELS: Record<(typeof MEDIA_REFERENCE_COLLECTIONS)[number], string> = {
  products: '产品',
  solutions: '解决方案',
  articles: '新闻',
  cases: '案例',
  'home-highlights': '首页轮播',
  resources: '资料下载',
}

/**
 * 每个集合里真正指向素材的字段。不同集合字段不同，统一拼 gallery/file 会触发
 * Payload 的 “paths cannot be queried” 报错，因此按集合分别构造条件。
 */
const REFERENCE_FIELDS: Record<(typeof MEDIA_REFERENCE_COLLECTIONS)[number], string[]> = {
  products: ['image'],
  solutions: ['image'],
  articles: ['image'],
  cases: ['image', 'gallery.image'],
  'home-highlights': ['image'],
  resources: ['file'],
}

type MediaReference = { collection: string; label: string; id: number; title: string }

function titleOf(doc: Record<string, unknown>) {
  const title = doc.title ?? doc.name ?? doc.alt ?? doc.headline
  return typeof title === 'string' && title.trim() ? title.trim() : `#${doc.id}`
}

/** Where a media document is still referenced. Drafts and published versions are both checked. */
export async function findMediaReferences(id: number, payload: Payload, user?: unknown): Promise<MediaReference[]> {
  const references: MediaReference[] = []
  for (const collection of MEDIA_REFERENCE_COLLECTIONS) {
    const fields = REFERENCE_FIELDS[collection]
    if (!fields.length) continue
    const where = (prefix: string) => ({
      or: fields.map(field => ({ [prefix + field]: field.includes('.') ? { in: [id] } : { equals: id } })),
    })
    const options = {
      collection: collection as 'products',
      depth: 0,
      limit: 50,
      overrideAccess: true,
      user: user as never,
    }
    // A newer draft may have removed the live cover. Check the main row and
    // retained versions (including the latest draft) independently.
    const current = (await payload.find({ ...options, where: where(''), draft: false, trash: true })) as unknown as { docs: Record<string, unknown>[] }
    const history = (await payload.findVersions({ ...options, where: where('version.') })) as unknown as { docs: Record<string, unknown>[] }
    const seen = new Set<number>()
    function add(docId: number, doc: Record<string, unknown>) {
      if (seen.has(docId)) return
      seen.add(docId)
      references.push({ collection, label: MEDIA_REFERENCE_LABELS[collection], id: docId, title: titleOf({ ...doc, id: docId }) })
    }
    for (const doc of current.docs) add(Number(doc.id), doc)
    for (const row of history.docs) {
      const parent = typeof row.parent === 'object' && row.parent ? (row.parent as { id?: unknown }).id : row.parent
      const version = (row.version ?? {}) as Record<string, unknown>
      if (parent != null) add(Number(parent), version)
    }
  }
  return references
}

export function describeMediaReferences(references: MediaReference[]) {
  const shown = references.slice(0, 3).map(item => `${item.label}《${item.title}》`).join('、')
  return `这张素材仍被 ${shown} 的正文、草稿或历史版本引用（已找到 ${references.length} 处）。请保留原文件。需要换图时，请另行上传新图片。`
}

/** Throws a 409 when any content still points at this media document. */
export async function assertMediaDeletable(id: number, payload: Payload, user?: unknown) {
  const references = await findMediaReferences(id, payload, user)
  if (references.length) throw new APIError(describeMediaReferences(references), 409, undefined, true)
}
