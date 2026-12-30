'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'
import { Command } from 'cmdk'
import { ArrowRight, Building2, Compass, FileSearch, LoaderCircle, Package, Search } from 'lucide-react'
import { localeHref, type Locale } from '@/lib/i18n'

type ProductResult = { title: string; model: string; href: string }
type SolutionResult = { title: string; subtitle: string; href: string }
type CaseResult = { title: string; location: string; href: string }
type TopicResult = { title: string; subtitle: string; href: string }
type Results = { topics: TopicResult[]; products: ProductResult[]; solutions: SolutionResult[]; cases: CaseResult[] }

const empty: Results = { topics: [], products: [], solutions: [], cases: [] }

export function QuickSearchDialog({
  locale,
  open,
  onOpenChange,
}: {
  locale: Locale
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const router = useRouter()
  const en = locale === 'en'
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<Results>(empty)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!open) {
      setQuery('')
      setResults(empty)
      setLoading(false)
    }
  }, [open])

  useEffect(() => {
    const term = query.trim()
    if (!open || term.length < 1) {
      setResults(empty)
      setLoading(false)
      return
    }
    const controller = new AbortController()
    const timer = window.setTimeout(async () => {
      setLoading(true)
      try {
        const response = await fetch(`/api/quick-search?q=${encodeURIComponent(term)}&locale=${locale}`, { signal: controller.signal })
        if (!response.ok) throw new Error('search failed')
        const data: Results = await response.json()
        if (!controller.signal.aborted) setResults(data)
      } catch (error) {
        if (!(error instanceof DOMException && error.name === 'AbortError')) setResults(empty)
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }, 150)
    return () => {
      controller.abort()
      window.clearTimeout(timer)
    }
  }, [query, open, locale])

  const total = results.topics.length + results.products.length + results.solutions.length + results.cases.length
  const suggestions = en
    ? ['iSEA', 'nutrient', 'monitoring buoy', 'food safety', 'water quality']
    : ['iSEA', '营养盐', '监测浮标', '食品安全', '水质检测']
  const trimmed = query.trim()
  const searchHref = useMemo(
    () => `${localeHref('/search', locale)}?q=${encodeURIComponent(trimmed)}`,
    [locale, trimmed],
  )

  const go = (href: string) => {
    onOpenChange(false)
    router.push(href)
  }

  const groups: { heading: string; icon: typeof Compass; items: { key: string; title: string; subtitle: string; href: string }[] }[] = [
    { heading: en ? 'Quick access' : '场景直达', icon: Compass, items: results.topics.map(item => ({ key: `topic-${item.href}`, ...item })) },
    { heading: en ? 'Products' : '产品与平台', icon: Package, items: results.products.map(item => ({ key: `product-${item.href}`, title: item.title, subtitle: item.model, href: item.href })) },
    { heading: en ? 'Solutions' : '解决方案', icon: Building2, items: results.solutions.map(item => ({ key: `solution-${item.href}`, ...item })) },
    { heading: en ? 'Case studies' : '典型案例', icon: FileSearch, items: results.cases.map(item => ({ key: `case-${item.href}`, title: item.title, subtitle: item.location, href: item.href })) },
  ].filter(group => group.items.length > 0)

  return (
    <Command.Dialog
      open={open}
      onOpenChange={onOpenChange}
      label={en ? 'Search site' : '站内搜索'}
      overlayClassName="qs-overlay"
      contentClassName="qs-dialog"
      {...{ shouldFilter: false }}
    >
      <div className="qs-dialog__head">
        <Search size={20} aria-hidden="true" />
        <Command.Input
          value={query}
          onValueChange={setQuery}
          placeholder={en ? 'Search models, scenarios, products…' : '搜索型号、场景、产品或方案…'}
          maxLength={80}
          aria-label={en ? 'Search models, scenarios, products' : '搜索型号、场景、产品或方案'}
          onKeyDown={event => {
            if (event.key === 'Enter' && trimmed && total === 0) {
              event.preventDefault()
              go(searchHref)
            }
          }}
        />
        {loading && <LoaderCircle size={17} className="qs-spin" aria-label={en ? 'Searching' : '正在搜索'} />}
        <button type="button" className="qs-close" onClick={() => onOpenChange(false)} aria-label={en ? 'Close search' : '关闭搜索'}>
          <kbd>ESC</kbd>
        </button>
      </div>

      <Command.List className="qs-list">
        {!trimmed && (
          <div className="qs-hint">
            <p>{en ? 'Try a model code or an application scenario:' : '输入型号代码或业务场景词直达，例如：'}</p>
            <Command.Group heading={en ? 'Suggested searches' : '试试这些'} className="qs-suggestions">
              {suggestions.map((word, index) => (
                <Command.Item key={word} value={`suggestion-${word}`} onSelect={() => setQuery(word)}>
                  <span className="qs-suggestion-key">{String(index + 1).padStart(2, '0')}</span>
                  <span>{word}</span>
                  <ArrowRight size={13} aria-hidden="true" />
                </Command.Item>
              ))}
            </Command.Group>
            <p className="qs-note">{en ? 'Use ↑ ↓ to navigate, Enter to open, Esc to close.' : '支持 ↑ ↓ 键切换、回车直达；检索范围覆盖全部已公开产品、方案与案例。'}</p>
          </div>
        )}

        {trimmed && total === 0 && (
          <Command.Empty className="qs-empty">
            {loading
              ? (en ? 'Searching…' : '正在检索…')
              : (en ? 'No direct match. Press Enter to view suggestions on the search page.' : '没有找到直接匹配项，按回车前往完整搜索页或尝试更短的型号词。')}
          </Command.Empty>
        )}

        {groups.map(({ heading, icon: Icon, items }) => (
          <Command.Group key={heading} heading={heading} className="qs-group">
            {items.map(item => (
              <Command.Item key={item.key} value={item.key} onSelect={() => go(item.href)} className="qs-item">
                <span className="qs-item__icon"><Icon size={15} aria-hidden="true" /></span>
                <span className="qs-item__copy">
                  <strong>{item.title}</strong>
                  <small>{item.subtitle}</small>
                </span>
                <ArrowRight size={15} className="qs-item__arrow" aria-hidden="true" />
              </Command.Item>
            ))}
          </Command.Group>
        ))}

        {trimmed && total === 0 && !loading && (
          <Command.Item
            value="search-all"
            onSelect={() => go(searchHref)}
            className="qs-item qs-item--all"
          >
            <span className="qs-item__icon"><Search size={15} aria-hidden="true" /></span>
            <span className="qs-item__copy">
              <strong>{en ? `Search all results for “${trimmed}”` : `在搜索页查看“${trimmed}”的全部结果`}</strong>
              <small>{en ? 'Press Enter to open the full search page' : '按回车进入完整搜索页'}</small>
            </span>
            <ArrowRight size={15} className="qs-item__arrow" aria-hidden="true" />
          </Command.Item>
        )}
      </Command.List>

      <div className="qs-dialog__foot">
        <span><kbd>↑</kbd><kbd>↓</kbd>{en ? 'Navigate' : '选择'}</span>
        <span><kbd>↵</kbd>{en ? 'Open' : '打开'}</span>
        <span><kbd>esc</kbd>{en ? 'Close' : '关闭'}</span>
        {trimmed && total > 0 && (
          <Link className="qs-all-link" href={searchHref} onClick={() => onOpenChange(false)}>
            {en ? 'See all results' : '查看全部结果'} <ArrowRight size={13} aria-hidden="true" />
          </Link>
        )}
      </div>
    </Command.Dialog>
  )
}
