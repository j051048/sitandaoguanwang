import type { DefaultServerCellComponentProps } from 'payload'
import { COLLECTION_DISPLAY_LABELS, INQUIRY_INTENT_LABELS, INQUIRY_STATUS_META, REVIEW_STATUS_META } from '../lib/admin-links'

function Badge({ label, tone }: { label: string; tone: 'neutral' | 'warning' | 'info' | 'success' }) {
  return (
    <div className={`zhz-badge zhz-badge--${tone}`}>
      <span className="zhz-badge__dot" aria-hidden="true" />
      <span>{label}</span>
    </div>
  )
}

export function ReviewStatusCell({ cellData }: DefaultServerCellComponentProps) {
  const key = typeof cellData === 'string' ? cellData : 'draft'
  const meta = REVIEW_STATUS_META[key] ?? { label: key || '待整理', tone: 'neutral' as const }
  return <Badge label={meta.label} tone={meta.tone} />
}

export function InquiryStatusCell({ cellData }: DefaultServerCellComponentProps) {
  const key = typeof cellData === 'string' ? cellData : 'new'
  const meta = INQUIRY_STATUS_META[key] ?? { label: key || '待联系', tone: 'warning' as const }
  return <Badge label={meta.label} tone={meta.tone} />
}

export function InquiryIntentCell({ cellData }: DefaultServerCellComponentProps) {
  const key = typeof cellData === 'string' ? cellData : ''
  const label = INQUIRY_INTENT_LABELS[key] ?? (key || '—')
  return <div className="zhz-intent-tag">{label}</div>
}

export function AuditCollectionCell({ cellData }: DefaultServerCellComponentProps) {
  const key = typeof cellData === 'string' ? cellData : ''
  return <span>{COLLECTION_DISPLAY_LABELS[key] || key || '—'}</span>
}
