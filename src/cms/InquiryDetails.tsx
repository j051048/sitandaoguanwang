'use client'

import { useFormFields } from '@payloadcms/ui'
import { useEffect, useState } from 'react'
import { inquiryModeLabels, normalizeInquiryMode, scenarioText } from '../lib/inquiry-validation'

export type InquiryContent = {
  mode?: string | null
  deviceNote?: string | null
  scenario?: string | null
  subject?: string | null
  message?: string | null
  selectorBrief?: string | null
  summary?: string | null
}

export function inquiryPreview(row: InquiryContent) {
  return (row.deviceNote || scenarioText(row.scenario) || row.subject || row.message || row.selectorBrief ||
    row.summary || inquiryModeLabels[normalizeInquiryMode(row.mode)]).slice(0, 48)
}

export function InquiryDetails({ row, lead = false }: { row: InquiryContent; lead?: boolean }) {
  return (
    <div className="zhz-inquiry-details" style={{ overflowWrap: 'anywhere', whiteSpace: 'pre-wrap' }}>
      <p><strong>{inquiryModeLabels[normalizeInquiryMode(row.mode)]}</strong>{!lead && row.subject && <> · {row.subject}</>}</p>
      {row.scenario && <p><strong>使用场景</strong>　{scenarioText(row.scenario)}</p>}
      {row.deviceNote && <p><strong>设备情况</strong>　{row.deviceNote}</p>}
      {!lead && row.message && <blockquote>{row.message}</blockquote>}
      {row.selectorBrief && <details open><summary>校园选型沟通单</summary><p>{row.selectorBrief}</p></details>}
      {row.summary && <details><summary>系统摘要（自动生成）</summary><p>{row.summary}</p></details>}
    </div>
  )
}

// The lead already stores the original subject and message. Read the remaining
// fields from the linked inquiry so existing leads work without a data copy.
export function LeadInquiryDetails() {
  const relation = useFormFields(([fields]) => fields.inquiry?.value)
  const id = Number(relation && typeof relation === 'object' && 'id' in relation ? relation.id : relation)
  const [result, setResult] = useState<{ id: number; row?: InquiryContent }>()
  const [attempt, retry] = useState(0)
  const valid = Number.isSafeInteger(id) && id > 0

  useEffect(() => {
    if (!valid) return
    const controller = new AbortController()
    const { signal } = controller
    void fetch(`/api/inquiries/${id}?depth=0`, { credentials: 'same-origin', cache: 'no-store', signal })
      .then(async response => {
        if (!response.ok) throw new Error()
        const row = await response.json()
        if (Number(row.id) !== id) throw new Error()
        if (!signal.aborted) setResult({ id, row })
      })
      .catch(() => { if (!signal.aborted) setResult({ id }) })
    return () => controller.abort()
  }, [id, valid, attempt])

  if (!valid) return <p>未关联原始咨询，请确认留言记录是否还在。</p>
  if (result?.id !== id) return <p role="status">正在读取咨询详情…</p>
  if (!result.row) return (
    <p role="alert">咨询详情读取失败，请确认登录状态和查看权限。
      <button type="button" onClick={() => { setResult(undefined); retry(value => value + 1) }}>重试</button>
      {' · '}<a href={`/admin/collections/inquiries/${id}`}>查看原始咨询</a>
    </p>
  )
  return <div className="zhz-inquiry-message"><InquiryDetails key={id} row={result.row} lead /></div>
}
