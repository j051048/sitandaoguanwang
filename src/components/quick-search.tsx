'use client'

import dynamic from 'next/dynamic'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Search } from 'lucide-react'
import type { Locale } from '@/lib/i18n'

// cmdk + Radix Dialog 只在用户第一次唤起搜索时下载，首屏不为浮层付出运行时成本。
const QuickSearchDialog = dynamic(
  () => import('./quick-search-dialog').then(module => module.QuickSearchDialog),
  { ssr: false },
)

export function QuickSearch({ locale }: { locale: Locale }) {
  const en = locale === 'en'
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [requested, setRequested] = useState(false)

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  useEffect(() => {
    const onGlobalKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setOpen(prev => {
          if (!prev) setRequested(true)
          return !prev
        })
      }
    }
    window.addEventListener('keydown', onGlobalKey)
    return () => window.removeEventListener('keydown', onGlobalKey)
  }, [])

  const openSearch = () => {
    setRequested(true)
    setOpen(true)
  }

  return (
    <>
      <button
        type="button"
        className="icon-button quick-search-trigger"
        aria-label={en ? 'Search site' : '站内搜索'}
        title={en ? 'Search (Ctrl+K)' : '快捷搜索 (Ctrl+K)'}
        aria-expanded={open}
        onClick={openSearch}
        onPointerEnter={() => { if (!requested) setRequested(true) }}
        onFocus={() => { if (!requested) setRequested(true) }}
      >
        <Search size={16} aria-hidden="true" />
        <span className="quick-search-placeholder">{en ? 'Search models…' : '搜索型号 / 方案…'}</span>
        <kbd className="quick-search-kbd">⌘K</kbd>
      </button>
      {requested && <QuickSearchDialog locale={locale} open={open} onOpenChange={setOpen} />}
    </>
  )
}
