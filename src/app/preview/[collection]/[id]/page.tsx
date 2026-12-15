import { headers } from 'next/headers'
import { notFound, redirect } from 'next/navigation'
import config from '@payload-config'
import { getPayload } from 'payload'
import { formatBeijingDateTime } from '@/lib/admin-format'
import { PreviewCanvas, type PreviewDoc } from '@/cms/PreviewCanvas'

export const instant = false

const COLLECTIONS: Record<string, string> = {
  articles: '公司新闻',
  products: '产品管理',
  solutions: '解决方案',
  cases: '典型案例',
  resources: '资料下载',
}

export default async function PreviewPage({ params }: { params: Promise<{ collection: string; id: string }> }) {
  const { collection, id } = await params
  const label = COLLECTIONS[collection]
  const numericId = Number(id)
  if (!label || !Number.isInteger(numericId) || numericId < 1) notFound()

  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: await headers() })
  if (!user) redirect(`/admin/login?redirect=${encodeURIComponent(`/preview/${collection}/${id}`)}`)
  if (!['admin', 'editor', 'reviewer'].includes(String(user.role))) notFound()

  const doc = await payload.findByID({
    collection: collection as 'articles',
    id: numericId,
    draft: true,
    depth: 2,
    overrideAccess: false,
    user,
  }) as unknown as PreviewDoc & { _status?: string }

  return <PreviewCanvas
    collection={collection}
    label={label}
    doc={doc}
    isPublished={doc._status === 'published'}
    updatedLabel={formatBeijingDateTime(doc.updatedAt)}
    editHref={`/admin/collections/${collection}/${id}`}
  />
}
