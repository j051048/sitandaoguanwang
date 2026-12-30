'use client'

import { Children, useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

const AUTOPLAY_MS = 6000

export function ApplicationCarousel({ children, en }: { children: ReactNode; en: boolean }) {
  const slides = Children.toArray(children)
  const [index, setIndex] = useState(0)
  const [tick, setTick] = useState(0)
  const [paused, setPaused] = useState(false)
  const hoverRef = useRef(false)
  const focusRef = useRef(false)
  const touchRef = useRef(false)
  const start = useRef<{ x: number; y: number } | null>(null)
  const active = slides.length ? index % slides.length : 0

  const goTo = useCallback((next: number) => {
    if (!slides.length) return
    setIndex(((next % slides.length) + slides.length) % slides.length)
    setTick(v => v + 1)
  }, [slides.length])

  const move = (step: number) => goTo(active + step)

  const syncPause = useCallback(() => {
    const next = hoverRef.current || focusRef.current || touchRef.current
    setPaused(next)
  }, [])

  // 自动轮播使用单个定时器；指示器进度由 CSS animation 驱动（只动 transform），
  // 不再每帧写 CSS 自定义属性，避免整棵轮播子树每秒被重新计算样式。
  // 悬停、键盘聚焦、触摸或减少动效时暂停推进并重置进度。
  useEffect(() => {
    if (slides.length < 2 || paused) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = window.setTimeout(() => goTo(active + 1), AUTOPLAY_MS)
    return () => window.clearTimeout(timer)
  }, [active, paused, slides.length, goTo])

  return (
    <div
      className="application-carousel"
      role="region"
      aria-labelledby="industries-title"
      data-paused={paused ? 'true' : undefined}
      onPointerEnter={event => {
        if (event.pointerType !== 'mouse') return
        hoverRef.current = true
        syncPause()
      }}
      onPointerLeave={event => {
        if (event.pointerType !== 'mouse') return
        hoverRef.current = false
        syncPause()
      }}
      onFocusCapture={() => {
        focusRef.current = true
        syncPause()
      }}
      onBlurCapture={event => {
        if (event.currentTarget.contains(event.relatedTarget as Node | null)) return
        focusRef.current = false
        syncPause()
      }}
      onKeyDown={event => {
        if (event.altKey || event.ctrlKey || event.metaKey || slides.length < 2) return
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault()
          if (event.target instanceof HTMLAnchorElement) {
            event.currentTarget.querySelector<HTMLButtonElement>('button')?.focus()
          }
          move(event.key === 'ArrowLeft' ? -1 : 1)
        }
      }}
    >
      <div
        className="application-slide"
        aria-live="polite"
        aria-atomic="true"
        onTouchStart={event => {
          const t = event.touches[0]
          if (event.touches.length === 1) {
            start.current = { x: t.clientX, y: t.clientY }
            touchRef.current = true
            syncPause()
          } else {
            start.current = null
          }
        }}
        onTouchCancel={() => {
          start.current = null
          touchRef.current = false
          syncPause()
        }}
        onTouchEnd={event => {
          const first = start.current
          start.current = null
          touchRef.current = false
          syncPause()
          if (!first || slides.length < 2) return
          const t = event.changedTouches[0]
          const dx = t.clientX - first.x
          if (Math.abs(dx) > 50 && Math.abs(dx) > 1.5 * Math.abs(t.clientY - first.y)) {
            move(dx < 0 ? 1 : -1)
          }
        }}
      >
        <div key={active} className="application-frame" data-animated={tick > 0 ? 'true' : undefined}>
          {slides[active]}
        </div>
      </div>

      {slides.length > 1 && (
        <div className="application-controls">
          <div className="application-dots" role="group" aria-label={en ? 'Slide navigation' : '轮播页码'}>
            {slides.map((_, i) => (
              <button
                key={i}
                type="button"
                className="application-dot"
                aria-label={en ? `Slide ${i + 1} of ${slides.length}` : `第 ${i + 1} 张，共 ${slides.length} 张`}
                aria-current={i === active ? 'true' : undefined}
                onClick={() => goTo(i)}
              />
            ))}
          </div>
          <div className="application-nav-buttons">
            <button
              type="button"
              className="application-prev"
              aria-label={en ? 'Previous feature' : '上一张'}
              onClick={() => move(-1)}
            >
              <ChevronLeft />
            </button>
            <button
              type="button"
              className="application-next"
              aria-label={en ? 'Next feature' : '下一张'}
              onClick={() => move(1)}
            >
              <ChevronRight />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
