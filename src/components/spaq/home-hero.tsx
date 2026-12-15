'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { SpaqBanner } from '@/lib/spaq'

export function HomeHero({ banners }: { banners: SpaqBanner[] }) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (paused || banners.length < 2) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = window.setInterval(() => {
      setIndex(value => (value + 1) % banners.length)
    }, 6000)
    return () => window.clearInterval(timer)
  }, [banners.length, paused])

  if (banners.length === 0) return null

  const current = banners[index] ?? banners[0]
  const step = (direction: number) => {
    setIndex(value => (value + direction + banners.length) % banners.length)
  }

  return (
    <section
      className="spq-hero"
      aria-roledescription="carousel"
      aria-label="斯坦道首页轮播"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={event => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setPaused(false)
      }}
    >
      <div className="spq-hero-track">
        {banners.map((banner, slideIndex) => (
          <Link
            key={`${banner.desktop}-${slideIndex}`}
            href={banner.href}
            className={`spq-hero-slide${slideIndex === index ? ' is-active' : ''}`}
            aria-hidden={slideIndex !== index}
            tabIndex={slideIndex === index ? 0 : -1}
            aria-label={`查看 ${banner.alt}`}
          >
            <picture>
              <source media="(max-width: 767px)" srcSet={banner.mobile} />
              <img
                src={banner.desktop}
                alt={banner.alt}
                width={1920}
                height={700}
                loading={slideIndex === 0 ? 'eager' : 'lazy'}
                fetchPriority={slideIndex === 0 ? 'high' : 'auto'}
              />
            </picture>
          </Link>
        ))}
      </div>
      <button type="button" className="spq-hero-arrow spq-hero-arrow--prev" aria-label="上一张" onClick={() => step(-1)}>
        <ChevronLeft aria-hidden="true" size={26} />
      </button>
      <button type="button" className="spq-hero-arrow spq-hero-arrow--next" aria-label="下一张" onClick={() => step(1)}>
        <ChevronRight aria-hidden="true" size={26} />
      </button>
      <div className="spq-hero-dots" role="tablist" aria-label="选择轮播图">
        {banners.map((banner, slideIndex) => (
          <button
            key={`dot-${banner.desktop}-${slideIndex}`}
            type="button"
            role="tab"
            aria-label={`第 ${slideIndex + 1} 张：${banner.alt}`}
            aria-selected={slideIndex === index}
            className={slideIndex === index ? 'is-active' : undefined}
            onClick={() => setIndex(slideIndex)}
          />
        ))}
      </div>
      <p className="spq-sr-only" aria-live="polite">
        当前为第 {index + 1} 张，共 {banners.length} 张：{current.alt}
      </p>
    </section>
  )
}
