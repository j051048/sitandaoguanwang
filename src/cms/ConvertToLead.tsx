'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useDocumentInfo } from '@payloadcms/ui'
import { ArrowRight, LoaderCircle, UserRoundPlus } from 'lucide-react'

export function ConvertToLead() {
  const { id, collectionSlug, savedDocumentData } = useDocumentInfo()
  const data = savedDocumentData as Record<string, unknown> | undefined
  const lead = data?.lead
  const leadId = typeof lead === 'object' && lead ? (lead as { id?: number }).id : typeof lead === 'number' ? lead : null
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  if (collectionSlug !== 'inquiries' || !data) return null
  if (leadId) return <div className="zhz-lead-action"><span>已转成跟进单</span><Link href={`/admin/collections/leads/${leadId}`}>去查看跟进单 <ArrowRight size={14} /></Link></div>

  async function convert() {
    setBusy(true); setError('')
    try {
      const response = await fetch('/api/leads/convert', {
        method: 'POST', credentials: 'include', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ inquiryId: id }),
      })
      const result = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(result.error || '转单失败，请稍后重试。')
      window.location.reload()
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : '转单失败，请稍后重试。')
      setBusy(false)
    }
  }

  return <div className="zhz-lead-action">
    <button type="button" onClick={convert} disabled={busy}>{busy ? <LoaderCircle size={15} className="spin" /> : <UserRoundPlus size={15} />}{busy ? '正在转单…' : '转成客户跟进单'}</button>
    <small>普通咨询直接改上方状态就行；只有需要长期报价/投标跟进的客户才需要点这里。</small>
    {error && <p role="alert">{error}</p>}
  </div>
}
