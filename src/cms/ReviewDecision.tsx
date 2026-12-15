'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Check, RotateCcw } from 'lucide-react'

export function ReviewDecision({ collection, id, updatedAt, fingerprint, onDone }: { updatedAt?: string; fingerprint?: string | null; collection: string; id: number | string; onDone?: () => void }) {
  const router = useRouter()
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState<'approve' | 'return' | null>(null)
  const [error, setError] = useState('')

  async function submit(action: 'approve' | 'return') {
    if (action === 'return' && !note.trim()) { setError('退回时请写清楚需要改什么。'); return }
    setBusy(action); setError('')
    try {
      const meResponse = await fetch('/api/users/me', { credentials: 'include', cache: 'no-store' })
      const me = await meResponse.json() as { token?: string }
      if (!me.token) throw new Error('登录状态已失效，请重新登录后再试。')
      const response = await fetch('/api/review', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${me.token}` },
        body: JSON.stringify({ collection, id, action, updatedAt, fingerprint, note: note.trim() }),
      })
      const body = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(body?.error || '操作没有成功，请稍后再试。')
      router.refresh(); onDone?.()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : '操作没有成功。')
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="zhz-review-decision">
      <label>
        <span>审核意见</span>
        <textarea value={note} onChange={event => setNote(event.target.value)} placeholder="通过可以不填；退回时请写清楚要改什么。" rows={3} />
      </label>
      {error && <p className="zhz-review-decision__error" role="alert">{error}</p>}
      <div className="zhz-review-decision__actions">
        <button type="button" className="zhz-admin-btn zhz-admin-btn--danger" onClick={() => void submit('return')} disabled={busy !== null}>
          <RotateCcw size={15} /> {busy === 'return' ? '正在退回…' : '退回修改'}
        </button>
        <button type="button" className="zhz-admin-btn zhz-admin-btn--primary" onClick={() => void submit('approve')} disabled={busy !== null}>
          <Check size={15} /> {busy === 'approve' ? '正在通过…' : '通过审核'}
        </button>
      </div>
    </div>
  )
}
