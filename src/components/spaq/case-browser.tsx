'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { ArrowRight } from 'lucide-react'

export interface CaseListCard {
  id: string
  title: string
  group: string
  groupSlug: string
  date: string
  summary: string
  coverThumb: string
}

export function CaseBrowser({
  groups,
  items,
}: {
  groups: { slug: string; label: string }[]
  items: CaseListCard[]
}) {
  const searchParams = useSearchParams()
  const requested = searchParams.get('group') ?? 'all'
  const activeSlug = requested === 'all' || groups.some(group => group.slug === requested) ? requested : 'all'
  const visible = activeSlug === 'all' ? items : items.filter(item => item.groupSlug === activeSlug)

  return (
    <div className="spq-case-browser">
      <nav className="spq-group-tabs" aria-label="案例分类">
        <Link href="/cases" scroll={false} className={activeSlug === 'all' ? 'is-active' : undefined}>
          全部
        </Link>
        {groups.map(group => (
          <Link
            key={group.slug}
            href={`/cases?group=${group.slug}`}
            scroll={false}
            className={activeSlug === group.slug ? 'is-active' : undefined}
          >
            {group.label}
          </Link>
        ))}
      </nav>

      <p className="spq-result-count">
        共 <strong>{visible.length}</strong> 个案例
      </p>

      <div className="spq-case-grid">
        {visible.map(item => (
          <Link key={item.id} href={`/cases/${item.id}`} className="spq-case-card spq-case-card--grid">
            <div className="spq-case-card-image">
              <img src={item.coverThumb} alt={item.title} loading="lazy" width={720} height={450} />
            </div>
            <div className="spq-case-card-body">
              <div className="spq-case-meta">
                <span>{item.group}</span>
                <time dateTime={item.date}>{item.date}</time>
              </div>
              <h2>{item.title}</h2>
              <p>{item.summary}</p>
              <span className="spq-card-more">
                <ArrowRight aria-hidden="true" size={15} /> 查看案例
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
