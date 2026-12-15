import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export function BackToWorkbench({ className = 'zhz-button-secondary zhz-back-to-workbench' }: { className?: string }) {
  return (
    <Link href="/admin" className={className} aria-label="返回工作台">
      <ArrowLeft size={16} aria-hidden="true" />
      <span className="zhz-back-to-workbench__label">返回工作台</span>
    </Link>
  )
}

export function BackToWorkbenchAction({ viewType }: { viewType?: string }) {
  if (viewType === 'dashboard') return null

  return <BackToWorkbench className="zhz-button-secondary zhz-back-to-workbench--topbar" />
}
