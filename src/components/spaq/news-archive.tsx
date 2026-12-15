'use client'

import Link from 'next/link'
import { useState } from 'react'
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'

export interface NewsListCard {
  id: string
  title: string
  date: string
  summary: string
  coverThumb: string
}

const PAGE_SIZE = 10

export function NewsArchive({ items }: { items: NewsListCard[] }) {
  const [page, setPage] = useState(1)
  const pageCount = Math.max(1, Math.ceil(items.length / PAGE_SIZE))
  const currentPage = Math.min(page, pageCount)
  const visible = items.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  return (
    <div className="spq-news-archive">
      <p className="spq-result-count">
        共 <strong>{items.length}</strong> 条新闻
      </p>
      <div className="spq-news-list">
        {visible.map(item => (
          <article key={item.id} className="spq-news-row">
            <Link href={`/news/${item.id}`} className="spq-news-row-image" tabIndex={-1} aria-hidden="true">
              <img src={item.coverThumb} alt="" loading="lazy" width={360} height={240} />
            </Link>
            <div className="spq-news-row-copy">
              <time dateTime={item.date}>{item.date}</time>
              <h2>
                <Link href={`/news/${item.id}`}>{item.title}</Link>
              </h2>
              {item.summary ? <p>{item.summary}</p> : null}
              <Link href={`/news/${item.id}`} className="spq-text-link">
                阅读全文 <ArrowRight aria-hidden="true" size={15} />
              </Link>
            </div>
          </article>
        ))}
      </div>
      {pageCount > 1 ? (
        <nav className="spq-pagination" aria-label="新闻分页">
          <button
            type="button"
            aria-label="上一页"
            disabled={currentPage === 1}
            onClick={() => setPage(value => Math.max(1, value - 1))}
          >
            <ChevronLeft aria-hidden="true" size={18} />
          </button>
          {Array.from({ length: pageCount }, (_, index) => index + 1).map(number => (
            <button
              key={number}
              type="button"
              aria-label={`第 ${number} 页`}
              aria-current={number === currentPage ? 'page' : undefined}
              className={number === currentPage ? 'is-active' : undefined}
              onClick={() => setPage(number)}
            >
              {number}
            </button>
          ))}
          <button
            type="button"
            aria-label="下一页"
            disabled={currentPage === pageCount}
            onClick={() => setPage(value => Math.min(pageCount, value + 1))}
          >
            <ChevronRight aria-hidden="true" size={18} />
          </button>
        </nav>
      ) : null}
    </div>
  )
}
