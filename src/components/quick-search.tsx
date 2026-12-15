'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createPortal } from 'react-dom'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ArrowRight, LoaderCircle, Search, X } from 'lucide-react'
import { localeHref, type Locale } from '@/lib/i18n'

type ProductResult = { title: string; model: string; href: string }
type SolutionResult = { title: string; subtitle: string; href: string }
type CaseResult = { title: string; location: string; href: string }
type TopicResult = { title: string; subtitle: string; href: string }
type Results = { topics: TopicResult[]; products: ProductResult[]; solutions: SolutionResult[]; cases: CaseResult[] }

const empty: Results = { topics: [], products: [], solutions: [], cases: [] }

export function QuickSearch({ locale }: { locale: Locale }) {
  const pathname = usePathname()
  const router = useRouter()
  const en = locale === 'en'
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<Results>(empty)
  const [loading, setLoading] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const inputRef = useRef<HTMLInputElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)

  const closeSearch = useCallback((restoreFocus = true) => {
    setOpen(false)
    if (restoreFocus) {
      window.setTimeout(() => triggerRef.current?.focus({ preventScroll: true }), 10)
    }
  }, [])

  // 支持全局 Ctrl+K / Cmd+K 唤起或收起原地搜索浮层
  useEffect(() => {
    const onGlobalKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setOpen((prev) => !prev)
      }
    }
    window.addEventListener('keydown', onGlobalKey)
    return () => window.removeEventListener('keydown', onGlobalKey)
  }, [])

  useEffect(() => {
    if (!open) return
    const timer = window.setTimeout(() => inputRef.current?.focus(), 30)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        closeSearch(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.clearTimeout(timer)
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
    }
  }, [open, closeSearch])

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  useEffect(() => {
    const term = query.trim()
    setActiveIndex(-1)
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
        setResults(data)
        setActiveIndex(0)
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

  const flatHrefs = useMemo(
    () => [
      ...results.topics.map((i) => i.href),
      ...results.products.map((i) => i.href),
      ...results.solutions.map((i) => i.href),
      ...results.cases.map((i) => i.href),
    ],
    [results],
  )

  const searchHref = `${localeHref('/search', locale)}?q=${encodeURIComponent(query.trim())}`
  const total = flatHrefs.length
  const showEmpty = query.trim().length > 0 && !loading && total === 0

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' && total > 0) {
      event.preventDefault()
      const next = (activeIndex + 1) % total
      setActiveIndex(next)
      bodyRef.current?.querySelectorAll<HTMLElement>('.quick-search-result')[next]?.scrollIntoView({ block: 'nearest' })
    } else if (event.key === 'ArrowUp' && total > 0) {
      event.preventDefault()
      const next = (activeIndex - 1 + total) % total
      setActiveIndex(next)
      bodyRef.current?.querySelectorAll<HTMLElement>('.quick-search-result')[next]?.scrollIntoView({ block: 'nearest' })
    } else if (event.key === 'Enter' && query.trim()) {
      event.preventDefault()
      const target = flatHrefs[activeIndex >= 0 ? activeIndex : 0] || searchHref
      setOpen(false)
      router.push(target)
    }
  }

  let cursor = -1
  const nextIndex = () => {
    cursor += 1
    return cursor
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className="icon-button quick-search-trigger"
        aria-label={en ? 'Search site' : '站内搜索'}
        title={en ? 'Search (Ctrl+K)' : '快捷搜索 (Ctrl+K)'}
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        <Search size={16} aria-hidden="true" />
        <span className="quick-search-placeholder">{en ? 'Search models…' : '搜索型号 / 方案…'}</span>
        <kbd className="quick-search-kbd">Ctrl K</kbd>
      </button>
      {open && createPortal(
        <div className="quick-search-layer" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) closeSearch(true) }}>
          <section className="quick-search-panel" role="dialog" aria-modal="true" aria-label={en ? 'Search site' : '站内搜索'}>
            <div className="quick-search-input">
              <Search size={19} aria-hidden="true" />
              <input
                ref={inputRef}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={handleInputKeyDown}
                placeholder={en ? 'Search models, scenarios, products…' : '搜索型号、场景、产品或方案…'}
                maxLength={80}
                aria-label={en ? 'Search models, scenarios, products' : '搜索型号、场景、产品或方案'}
                aria-autocomplete="list"
                aria-expanded={total > 0}
              />
              {loading && <LoaderCircle size={17} className="animate-spin" aria-label={en ? 'Searching' : '正在搜索'} />}
              <button type="button" className="quick-search-close" onClick={() => closeSearch(true)} aria-label={en ? 'Close search' : '关闭搜索'}>
                <kbd>ESC</kbd><X size={16} />
              </button>
            </div>

            <div className="quick-search-body" ref={bodyRef}>
              {!query.trim() && (
                <div className="quick-search-hint">
                  <p>{en ? 'Try a model code or an application scenario:' : '输入型号代码或业务场景词直达，例如：'}</p>
                  <div className="quick-search-suggestions">
                    {(en
                      ? ['iSEA', 'nutrient', 'monitoring buoy', 'food safety', 'water quality']
                      : ['iSEA', '营养盐', '监测浮标', '食品安全', '水质检测']
                    ).map((word) => (
                      <button type="button" key={word} onClick={() => { setQuery(word); inputRef.current?.focus() }}>{word}</button>
                    ))}
                  </div>
                  <p className="quick-search-note">{en ? 'Use ↑ ↓ to navigate, Enter to open, Esc to close.' : '支持 ↑ ↓ 键切换、回车直达；检索范围覆盖全部已公开产品、方案与案例。'}</p>
                </div>
              )}

              {showEmpty && <p className="quick-search-empty">{en ? 'No published result. Press Enter to view suggestions on the search page.' : '没有找到直接匹配项，按回车前往完整搜索页或尝试更短的型号词。'}</p>}

              {results.topics.length > 0 && (
                <div className="quick-search-group">
                  <h2>{en ? 'Quick access' : '场景直达'}</h2>
                  {results.topics.map((item) => {
                    const idx = nextIndex()
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        data-active={activeIndex === idx ? 'true' : undefined}
                        className="quick-search-result"
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => setOpen(false)}
                      >
                        <span><strong>{item.title}</strong><small>{item.subtitle}</small></span>
                        <ArrowRight size={15} />
                      </Link>
                    )
                  })}
                </div>
              )}

              {results.products.length > 0 && (
                <div className="quick-search-group">
                  <h2>{en ? 'Products' : '产品与平台'}</h2>
                  {results.products.map((item) => {
                    const idx = nextIndex()
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        data-active={activeIndex === idx ? 'true' : undefined}
                        className="quick-search-result"
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => setOpen(false)}
                      >
                        <span><strong>{item.model}</strong><small>{item.title}</small></span>
                        <ArrowRight size={15} />
                      </Link>
                    )
                  })}
                </div>
              )}

              {results.solutions.length > 0 && (
                <div className="quick-search-group">
                  <h2>{en ? 'Solutions' : '解决方案'}</h2>
                  {results.solutions.map((item) => {
                    const idx = nextIndex()
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        data-active={activeIndex === idx ? 'true' : undefined}
                        className="quick-search-result"
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => setOpen(false)}
                      >
                        <span><strong>{item.title}</strong><small>{item.subtitle}</small></span>
                        <ArrowRight size={15} />
                      </Link>
                    )
                  })}
                </div>
              )}

              {results.cases.length > 0 && (
                <div className="quick-search-group">
                  <h2>{en ? 'Case studies' : '典型案例'}</h2>
                  {results.cases.map((item) => {
                    const idx = nextIndex()
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        data-active={activeIndex === idx ? 'true' : undefined}
                        className="quick-search-result"
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => setOpen(false)}
                      >
                        <span><strong>{item.title}</strong><small>{item.location}</small></span>
                        <ArrowRight size={15} />
                      </Link>
                    )
                  })}
                </div>
              )}
            </div>

            {query.trim() && total > 0 && (
              <Link className="quick-search-all" href={searchHref} onClick={() => setOpen(false)}>
                {en ? 'See all results on the search page' : '在搜索页查看全部结果'} <ArrowRight size={14} />
              </Link>
            )}
          </section>
        </div>,
        document.body,
      )}
    </>
  )
}
