'use client'

import { useDocumentInfo } from '@payloadcms/ui'
import { MonitorSmartphone } from 'lucide-react'
import { CONTENT_COLLECTIONS } from '@/lib/admin-links'

export function DraftPreviewButton() {
  const { id, collectionSlug } = useDocumentInfo()
  if (!collectionSlug || !CONTENT_COLLECTIONS.some(item => item.slug === collectionSlug)) return null
  if (!id) {
    return <span className="zhz-preview-link zhz-preview-link--disabled" aria-disabled="true"><MonitorSmartphone size={15} /> 填完内容后可预览</span>
  }
  const href = `/preview/${collectionSlug}/${encodeURIComponent(String(id))}`
  return (
    <a className="zhz-preview-link" href={href} target="_blank" rel="noopener noreferrer">
      <MonitorSmartphone size={15} aria-hidden="true" />
      预览效果
    </a>
  )
}
