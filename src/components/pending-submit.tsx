'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'

/**
 * 表单提交后到新页面出现之间，浏览器没有任何反馈。
 * 这里在 submit 通过校验后立刻把按钮置为等待态，避免用户重复点击，也让等待可被读屏感知。
 */
export function PendingSubmit({ children, pending, className, ariaLabel, pendingLabel }: { children: ReactNode; pending: ReactNode; className: string; ariaLabel?: string; pendingLabel?: string }) {
  const ref = useRef<HTMLButtonElement>(null)
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    const form = ref.current?.form
    if (!form) return
    const onSubmit = () => {
      if (!form.checkValidity()) return
      setBusy(true)
      window.setTimeout(() => setBusy(false), 8000)
    }
    form.addEventListener('submit', onSubmit)
    return () => form.removeEventListener('submit', onSubmit)
  }, [])
  return (
    <button ref={ref} type="submit" className={className} aria-label={ariaLabel} aria-busy={busy} disabled={busy} title={pendingLabel}>
      {busy ? pending : children}
    </button>
  )
}
