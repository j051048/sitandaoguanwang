'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, Search } from 'lucide-react'
import { spaqSearchKeywords } from '@/lib/spaq-site'

interface SearchItem {
  type: 'product' | 'solution' | 'case' | 'news' | 'page' | 'category'
  title: string
  url: string
  summary: string
  text: string
}

const typeLabels: Record<SearchItem['type'], string> = {
  product: '产品',
  solution: '解决方案',
  case: '典型案例',
  news: '公司新闻',
  page: '页面',
  category: '产品分类',
}

export function SearchClient() {
  const searchParams = useSearchParams()
  const initial = (searchParams.get('q') ?? searchParams.get('key') ?? '').trim()
  const [input, setInput] = useState(initial)
  const [index, setIndex] = useState<SearchItem[]>([])
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    setInput(initial)
  }, [initial])

  useEffect(() => {
    let alive = true
    fetch('/spaq/search-index.json')
      .then(response => {
        if (!response.ok) throw new Error('search index unavailable')
        return response.json() as Promise<SearchItem[]>
      })
      .then(items => {
        if (!alive) return
        setIndex(Array.isArray(items) ? items : [])
        setLoading(false)
      })
      .catch(() => {
        if (!alive) return
        setFailed(true)
        setLoading(false)
      })
    return () => {
      alive = false
    }
  }, [])

  const keyword = input.trim().toLowerCase()
  const results = useMemo(() => {
    if (!keyword) return []
    return index
      .filter(item => `${item.title} ${item.summary} ${item.text} ${typeLabels[item.type]}`.toLowerCase().includes(keyword))
      .slice(0, 80)
  }, [index, keyword])

  return (
    <div className="spq-search">
      <form
        className="spq-search-form"
        role="search"
        onSubmit={event => {
          event.preventDefault()
        }}
      >
        <label htmlFor="spq-search-input" className="spq-sr-only">
          搜索站内产品、解决方案、案例与新闻
        </label>
        <Search aria-hidden="true" size={20} />
        <input
          id="spq-search-input"
          type="search"
          value={input}
          onChange={event => setInput(event.target.value)}
          placeholder="搜索产品、解决方案、案例或新闻"
          autoComplete="off"
        />
        {input ? (
          <button type="button" className="spq-search-clear" onClick={() => setInput('')}>
            清除
          </button>
        ) : null}
      </form>

      {!keyword ? (
        <div className="spq-search-empty">
          <p>热门搜索</p>
          <div className="spq-keyword-list">
            {spaqSearchKeywords.map(word => (
              <Link key={word} href={`/search?q=${encodeURIComponent(word)}`}>
                {word}
              </Link>
            ))}
          </div>
          <p className="spq-search-hint">也可以按旧站入口的搜索关键词直接查询。</p>
        </div>
      ) : loading ? (
        <p className="spq-empty">正在加载搜索索引…</p>
      ) : failed ? (
        <p className="spq-empty">搜索索引暂时无法加载，请刷新页面后重试。</p>
      ) : results.length === 0 ? (
        <div className="spq-search-empty">
          <p>未找到与“{input.trim()}”相关的内容。</p>
          <p className="spq-search-hint">请尝试更换关键词。</p>
        </div>
      ) : (
        <>
          <p className="spq-result-count" aria-live="polite">
            找到 <strong>{results.length}</strong> 条与“{input.trim()}”相关的内容
          </p>
          <ul className="spq-search-results">
            {results.map(item => (
              <li key={`${item.type}-${item.url}-${item.title}`}>
                <div className="spq-search-result-head">
                  <span className={`spq-type-tag spq-type-tag--${item.type}`}>{typeLabels[item.type]}</span>
                  <Link href={item.url}>{item.title}</Link>
                </div>
                {item.summary ? <p>{item.summary}</p> : null}
              </li>
            ))}
          </ul>
          {results.length === 80 ? (
            <p className="spq-search-hint">
              <Link href="/contact">
                没找到需要的内容？告诉我们 <ArrowRight aria-hidden="true" size={14} />
              </Link>
            </p>
          ) : null}
        </>
      )}
    </div>
  )
}
