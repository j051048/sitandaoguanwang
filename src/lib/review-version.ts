import { createHash } from 'node:crypto'

type Row = Record<string, unknown>
const administrative = new Set([
  'id', 'createdAt', 'updatedAt', 'deletedAt', '_status', 'reviewStatus', 'reviewNote',
  'reviewedBy', 'reviewedAt', 'submittedAt', 'reviewFingerprint', 'lastEditedBy',
  'publishAt', 'publishAttempts', 'lastPublishError', 'localeTabs', 'englishReference',
  'coverPreview', 'publishedPreview', 'slidePreview',
])
const relations = new Set(['image', 'file', 'product', 'solution', 'products', 'solutions'])

// Payload generates array row IDs and may populate relationship objects at different depths.
// Keep order and related document IDs, not incidental CMS metadata.
function canonical(value: unknown, key = '', root = false): unknown {
  if (value == null || value === '') return null
  if (value instanceof Date) return value.toISOString()
  if (Array.isArray(value)) return value.length ? value.map(item => canonical(item, key)) : null
  if (relations.has(key)) {
    const id = typeof value === 'object' ? (value as Row).id : value
    return id == null ? null : String(id)
  }
  if (typeof value !== 'object') return value
  const out: Row = {}
  for (const name of Object.keys(value).sort()) {
    if (name === 'id' || (root && administrative.has(name))) continue
    const item = canonical((value as Row)[name], name)
    if (item != null) out[name] = item
  }
  return out
}

export function reviewFingerprint(collection: string, row: Row) {
  return createHash('sha256').update(JSON.stringify([collection, canonical(row, '', true)])).digest('hex')
}

export function matchesReview(collection: string, row: Row) {
  return Boolean(row.reviewFingerprint && row.reviewFingerprint === reviewFingerprint(collection, row))
}
