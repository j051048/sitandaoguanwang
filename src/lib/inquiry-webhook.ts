import { createHash } from 'node:crypto'
import type { Inquiry } from '@/payload-types'
import { normalizeInquiryMode } from './inquiry-validation'

type Header = Pick<Inquiry, 'id' | 'reference' | 'mode'>
type Due = Header & { status: 'new' | 'working'; followUpAt: Date }

// Never serialize a CMS object or accept user-entered text as delivery metadata.
function metadata(row: Header) {
  if (!Number.isSafeInteger(row.id) || row.id <= 0) throw new Error('Invalid inquiry ID')
  return {
    reference: /^(?:ZHZ|SD)-\d{8}-[A-F0-9]{8}$/.test(row.reference) ? row.reference : `ZHZ-ID-${row.id}`,
    mode: normalizeInquiryMode(row.mode),
    adminPath: `/admin/collections/inquiries/${row.id}`,
  }
}

export function newInquiryNotice(row: Header & Pick<Inquiry, 'intent' | 'createdAt'>) {
  const info = metadata(row)
  return {
    key: info.reference,
    body: {
      ...info,
      intent: row.intent === 'product' || row.intent === 'support' ? row.intent : 'solution',
      createdAt: new Date(row.createdAt).toISOString(),
    },
  }
}

export function followUpNotice(row: Due) {
  const followUpAt = row.followUpAt.toISOString()
  const key = createHash('sha256').update(`follow-up:${row.id}:${followUpAt}`).digest('hex')
  return {
    key: 'follow-up-' + key,
    body: {
      kind: 'follow-up',
      count: 1,
      items: [{ ...metadata(row), status: row.status === 'working' ? 'working' : 'new', followUpAt }],
    },
  }
}

export async function postNotice(url: string, notice: ReturnType<typeof newInquiryNotice | typeof followUpNotice>) {
  const token = process.env.INQUIRY_WEBHOOK_TOKEN
  const result = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      'Idempotency-Key': notice.key,
    },
    body: JSON.stringify(notice.body),
    redirect: 'error',
    signal: AbortSignal.timeout(7000),
  })
  if (!result.ok) throw new Error('Notification endpoint rejected request')
}
