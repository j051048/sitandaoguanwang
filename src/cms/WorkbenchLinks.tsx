'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, SearchCheck, Sparkles } from 'lucide-react'

const TOOL_LINKS = [
  { href: '/admin/seo', label: '一键网站体检', icon: SearchCheck },
  { href: '/admin/ai', label: '智能写稿助手', icon: Sparkles },
]

export function WorkbenchLinks() {
  const pathname = usePathname()
  const active = pathname === '/admin' || pathname === '/admin/'
  return (
    <div className="zhz-nav-workbench">
      <Link href="/admin" className={`zhz-nav-workbench__link${active ? ' is-active' : ''}`}>
        <LayoutDashboard size={16} aria-hidden="true" />
        <span>工作台首页</span>
      </Link>
    </div>
  )
}

export function MoreToolsLinks() {
  const pathname = usePathname()
  return (
    <div className="zhz-nav-workbench zhz-nav-tools">
      <span className="zhz-nav-workbench__label">更多工具</span>
      {TOOL_LINKS.map(({ href, label, icon: Icon }) => {
        const active = pathname.startsWith(href)
        return (
          <Link key={href} href={href} className={`zhz-nav-workbench__link${active ? ' is-active' : ''}`}>
            <Icon size={16} aria-hidden="true" />
            <span>{label}</span>
          </Link>
        )
      })}
    </div>
  )
}
