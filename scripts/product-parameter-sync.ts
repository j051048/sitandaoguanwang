import { assertPublication } from '../src/lib/workflow'
import type { ParameterEvidence } from './content-validation'

export type ParameterSyncDocument = {
  slug: string
  description: string
  sourceUrl?: string | null
  parameters?: readonly { label: string; value: string }[] | null
  sections?: readonly { heading?: string | null; text: string }[] | null
  _status?: 'draft' | 'published' | null
  reviewStatus?: 'draft' | 'pending' | 'approved' | 'changes_requested' | null
  evidence?: string | null
}

const sections = (doc: ParameterSyncDocument) => (doc.sections || []).map(section => ({ heading: section.heading || '', text: section.text }))

/** Conservative eligibility check shared by dry-run and the write-time hook. */
export function parameterSyncDecision(current: ParameterSyncDocument, source: ParameterSyncDocument | undefined, evidence: ParameterEvidence | undefined): { eligible: true; parameters: { label: string; value: string }[] } | { eligible: false; reason: string } {
  if (!source || !evidence || current.slug !== source.slug || current.slug !== evidence.slug) return { eligible: false, reason: '不属于本次有逐字段证据的 28 款产品' }
  if (current.parameters?.length) return { eligible: false, reason: '已有结构化参数，保留运营内容' }
  if (current.description !== source.description || JSON.stringify(sections(current)) !== JSON.stringify(sections(source))) return { eligible: false, reason: '简介或正文已变化，需要业务人员复核' }
  if (current.sourceUrl !== source.sourceUrl || current.sourceUrl !== evidence.sourceUrl) return { eligible: false, reason: '来源链接已变化，需要业务人员复核' }
  if (!['draft', 'published'].includes(current._status || '')) return { eligible: false, reason: '发布状态缺失或未知' }
  try {
    assertPublication({ role: 'admin', status: current._status || undefined, evidence: current.evidence })
  } catch { return { eligible: false, reason: '现有发布记录不满足发布条件，需要先在后台复核' } }
  const parameters = evidence.rows.map(row => ({ label: row.label, value: row.value }))
  if (!parameters.length || JSON.stringify(parameters) !== JSON.stringify((source.parameters || []).map(p => ({ label: p.label, value: p.value })))) return { eligible: false, reason: '本地参数与证据记录不一致' }
  for (const row of evidence.rows) {
    const index = /^sections\[(\d+)\]\.text$/.exec(row.sourceField)
    const text = row.sourceField === 'description' ? source.description : index ? source.sections?.[Number(index[1])]?.text : undefined
    if (!row.quote || !text?.includes(row.quote)) return { eligible: false, reason: '本地正文无法支持参数证据' }
  }
  return { eligible: true, parameters }
}
