'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { ArrowRight, Check, Scale, X } from 'lucide-react'
import { localeHref } from '@/lib/i18n'

const STORAGE_KEY = 'zhz-compare-v1'
const CHANGE_EVENT = 'zhz-compare-change'
const LIMIT_EVENT = 'zhz-compare-limit'
const MAX_ITEMS = 3

export type CompareEntry = {
  slug: string
  label: string
}

function readEntries(): CompareEntry[] {
  if (typeof window === 'undefined') return []
  try {
    const parsed = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '[]')
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter((item): item is CompareEntry => Boolean(item && typeof item.slug === 'string' && typeof item.label === 'string'))
      .slice(0, MAX_ITEMS)
  } catch {
    return []
  }
}

export function syncCompareStorage(entries: CompareEntry[]) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries.slice(0, MAX_ITEMS)))
    window.dispatchEvent(new Event(CHANGE_EVENT))
  } catch {
    // 隐私模式禁用存储时静默回退
  }
}

function useEntries() {
  const [entries, setEntries] = useState<CompareEntry[]>([])
  useEffect(() => {
    const sync = () => setEntries(readEntries())
    sync()
    window.addEventListener(CHANGE_EVENT, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(CHANGE_EVENT, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])
  return entries
}

export function CompareToggle({
  slug,
  label,
  entryLabel,
  selectedLabel,
  maxLabel,
}: {
  slug: string
  label: string
  entryLabel: string
  selectedLabel: string
  maxLabel: string
}) {
  const entries = useEntries()
  const active = entries.some((entry) => entry.slug === slug)
  const full = entries.length >= MAX_ITEMS && !active

  const toggle = () => {
    const current = readEntries()
    if (current.some((entry) => entry.slug === slug)) {
      syncCompareStorage(current.filter((entry) => entry.slug !== slug))
      return
    }
    if (current.length >= MAX_ITEMS) {
      window.dispatchEvent(new CustomEvent(LIMIT_EVENT, { detail: maxLabel }))
      return
    }
    syncCompareStorage([...current, { slug, label: entryLabel }])
  }

  return (
    <button
      type="button"
      className={`compare-toggle product-card-compare${active ? ' is-added' : ''}${full ? ' is-full' : ''}`}
      onClick={toggle}
      title={full ? maxLabel : undefined}
      aria-pressed={active}
    >
      {active ? <Check size={14} /> : <Scale size={14} />}
      <span>{active ? selectedLabel : label}</span>
    </button>
  )
}

export function CompareBasket() {
  const entries = useEntries()
  const pathname = usePathname()
  const [limitNotice, setLimitNotice] = useState('')
  const locale = pathname.startsWith('/en') ? 'en' : 'zh'
  const hidden = pathname.includes('/compare') || entries.length === 0

  useEffect(() => {
    document.body.classList.toggle('has-compare-dock', !hidden)
    return () => document.body.classList.remove('has-compare-dock')
  }, [hidden])

  useEffect(() => {
    let timer: number | undefined
    const onLimit = (event: Event) => {
      const msg = (event as CustomEvent<string>).detail
      setLimitNotice(msg || '')
      window.clearTimeout(timer)
      timer = window.setTimeout(() => setLimitNotice(''), 2600)
    }
    window.addEventListener(LIMIT_EVENT, onLimit)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener(LIMIT_EVENT, onLimit)
    }
  }, [])

  if (hidden) return null

  const params = new URLSearchParams()
  entries.forEach((entry) => params.append('product', entry.slug))
  const href = `${localeHref('/compare', locale)}?${params.toString()}`
  const en = locale === 'en'
  const ready = entries.length >= 2

  const clear = () => syncCompareStorage([])
  const remove = (slug: string) => syncCompareStorage(entries.filter((entry) => entry.slug !== slug))

  const hintText = limitNotice
    || (ready
      ? (en ? 'Ready for side-by-side comparison.' : '已选满可对比数量，一键并排核对参数。')
      : (en ? 'Pick 1–2 more models to compare side by side.' : '再选 1–2 款即可并排核对参数差异。'))

  return (
    <aside className="compare-dock" aria-label={en ? 'Compare selection' : '产品对比篮'}>
      <div className="container compare-dock__inner">
        <div className="compare-dock__summary" aria-live="polite">
          <Scale size={18} aria-hidden="true" />
          <strong>{en ? `Compare ${entries.length} / 3` : `已选 ${entries.length} / 3`}</strong>
          <span className={limitNotice ? 'compare-dock__warn' : undefined}>{hintText}</span>
        </div>
        <div className="compare-dock__items">
          {entries.map((entry) => (
            <span className="compare-chip" key={entry.slug}>
              {entry.label}
              <button type="button" onClick={() => remove(entry.slug)} aria-label={`${en ? 'Remove' : '移除'} ${entry.label}`}>
                <X size={12} />
              </button>
            </span>
          ))}
        </div>
        <div className="compare-dock__actions">
          <button type="button" className="compare-dock__clear" onClick={clear}>{en ? 'Clear' : '清空'}</button>
          <Link className="button button-primary button-small" href={href}>
            {ready
              ? (en ? `Compare (${entries.length})` : `一键对比 (${entries.length})`)
              : (en ? 'Add more on compare page' : '前往选型对比')}
            <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </aside>
  )
}
