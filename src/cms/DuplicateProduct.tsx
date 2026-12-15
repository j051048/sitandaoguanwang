'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { adminFailureFromResponse, describeAdminFailure, type AdminFailureText } from '@/lib/admin-error-messages'

/**
 * 产品列表里的「复制」操作：服务端生成新草稿并清空发布/审核状态，
 * 成功后直接进入副本编辑页，避免编辑在列表里反复操作。
 */
export function DuplicateProduct({ id }: { id: number | string }) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [failure, setFailure] = useState<AdminFailureText | null>(null)

  async function duplicate() {
    if (busy || !window.confirm('复制为新草稿？将沿用正文、参数和配图，请核实图片授权，并重新填写型号与资料依据。')) return
    setBusy(true)
    setFailure(null)
    let response: Response
    try {
      response = await fetch('/api/admin/products/duplicate', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ id }),
      })
    } catch {
      setFailure(describeAdminFailure({ offline: true }))
      setBusy(false)
      return
    }
    if (!response.ok) {
      setFailure(await adminFailureFromResponse(response))
      setBusy(false)
      return
    }
    const result = (await response.json().catch(() => null)) as { ok?: boolean; id?: number | string; error?: string } | null
    if (!result?.ok || result.id == null) {
      setFailure(describeAdminFailure({ status: response.status, message: result?.error }))
      setBusy(false)
      return
    }
    router.push(`/admin/collections/products/${result.id}`)
    router.refresh()
  }

  return (
    <span className="zhz-products-duplicate">
      <button type="button" className="zhz-products-duplicate__btn" onClick={duplicate} disabled={busy}>
        {busy ? '复制中…' : '复制'}
      </button>
      {failure && (
        <span className="zhz-products-duplicate__error" role="alert" title={failure.detail}>
          {failure.title}。{failure.next}
        </span>
      )}
    </span>
  )
}
