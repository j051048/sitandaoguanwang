'use client'

import { Children, useRef, useState, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

export function ApplicationCarousel({ children, en }: { children: ReactNode; en: boolean }) {
  const slides = Children.toArray(children)
  const [index, setIndex] = useState(0)
  const [tick, setTick] = useState(0)
  const start = useRef<{ x: number; y: number } | null>(null)
  const active = slides.length ? index % slides.length : 0

  const goTo = (next: number) => {
    if (!slides.length) return
    setIndex(((next % slides.length) + slides.length) % slides.length)
    setTick(v => v + 1)
  }

  const move = (step: number) => goTo(active + step)

  return (
    <div
      className="application-carousel"
      role="region"
      aria-labelledby="industries-title"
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
          start.current = event.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null
        }}
        onTouchCancel={() => {
          start.current = null
        }}
        onTouchEnd={event => {
          const first = start.current
          start.current = null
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
        <>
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
        </>
      )}
    </div>
  )
}
