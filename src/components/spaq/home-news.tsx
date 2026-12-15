'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { ArrowRight } from 'lucide-react'

export interface HomeNewsItem {
  id: string
  title: string
  date: string
  cover: string
  coverThumb: string
  summary: string
}

export function HomeNews({ items, features = items.slice(0, 3) }: { items: HomeNewsItem[]; features?: HomeNewsItem[] }) {
  const [featureIndex, setFeatureIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const slides = features.length > 0 ? features : items.slice(0, 3)

  useEffect(() => {
    if (paused || slides.length < 2) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = window.setInterval(() => {
      setFeatureIndex(value => (value + 1) % slides.length)
    }, 6000)
    return () => window.clearInterval(timer)
  }, [slides.length, paused])

  if (items.length === 0) return null
  const activeFeatureIndex = featureIndex % slides.length
  const feature = slides[activeFeatureIndex] ?? slides[0] ?? items[0]

  return (
    <div className="spq-home-news">
      <div
        className="spq-home-news-feature"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <Link href={`/news/${feature.id}`} className="spq-home-news-feature-link" aria-label={`阅读新闻：${feature.title}`}>
          <img src={feature.cover} alt={feature.title} loading="lazy" width={960} height={640} />
          <span className="spq-home-news-caption">{feature.title}</span>
        </Link>
        <div className="spq-home-news-dots">
          {slides.map((item, index) => (
            <button
              key={item.id}
              type="button"
              aria-label={`切换到第 ${index + 1} 条新闻`}
              aria-pressed={index === activeFeatureIndex}
              className={index === activeFeatureIndex ? 'is-active' : undefined}
              onClick={() => setFeatureIndex(index)}
            />
          ))}
        </div>
      </div>

      <div className="spq-home-news-side">
        <ul className="spq-news-rows">
          {items.map(item => (
            <li key={item.id}>
              <Link href={`/news/${item.id}`}>
                <span>{item.title}</span>
                <time dateTime={item.date}>{item.date}</time>
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/news" className="spq-more-button spq-more-button--small">
          查看更多 <ArrowRight aria-hidden="true" size={15} />
        </Link>
      </div>
    </div>
  )
}
