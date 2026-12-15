'use client'

import Link from 'next/link'
import { useState } from 'react'
import { ArrowRight } from 'lucide-react'

export interface HomeCaseCard {
  id: string
  title: string
  coverThumb: string
  date: string
  summary: string
}

export interface HomeCaseGroup {
  slug: string
  label: string
  items: HomeCaseCard[]
}

function dateParts(date: string) {
  const [year = '', month = '', day = ''] = date.split('-')
  return { year, month, day: day || '01' }
}

export function HomeCaseShowcase({ groups }: { groups: HomeCaseGroup[] }) {
  const [activeSlug, setActiveSlug] = useState(groups[0]?.slug ?? '')
  const active = groups.find(group => group.slug === activeSlug) ?? groups[0]
  if (!active) return null

  return (
    <div className="spq-case-showcase">
      <div className="spq-case-rail">
        <div className="spq-case-rail-head">
          <span className="spq-eyebrow">CASE</span>
          <h2>典型案例</h2>
        </div>
        <div className="spq-case-tabs" role="tablist" aria-label="典型案例分类">
          {groups.map(group => (
            <button
              key={group.slug}
              type="button"
              role="tab"
              aria-selected={group.slug === active.slug}
              className={group.slug === active.slug ? 'is-active' : undefined}
              onClick={() => setActiveSlug(group.slug)}
            >
              <span>{group.label}</span>
              <ArrowRight aria-hidden="true" size={16} />
            </button>
          ))}
        </div>
        <Link href={`/cases?group=${active.slug}`} className="spq-text-link">
          查看全部案例 <ArrowRight aria-hidden="true" size={15} />
        </Link>
      </div>

      <div className="spq-case-cards" role="tabpanel">
        {active.items.map(item => {
          const { year, month, day } = dateParts(item.date)
          return (
            <Link key={item.id} href={`/cases/${item.id}`} className="spq-case-card">
              <div className="spq-case-card-image">
                <img src={item.coverThumb} alt={item.title} loading="lazy" width={720} height={450} />
              </div>
              <div className="spq-case-card-body">
                <h3>{item.title}</h3>
                <p>{item.summary}</p>
                <div className="spq-case-date">
                  <strong>{day}</strong>
                  <span>/ {year}-{month}</span>
                </div>
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
