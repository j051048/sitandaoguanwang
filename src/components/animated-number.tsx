'use client'

import NumberFlow from '@number-flow/react'
import { useEffect, useRef, useState } from 'react'

/**
 * 数字翻牌：SSR 直接输出真实数值，水合后进入视口才滚动到目标值。
 * 非纯数字（例如“国家级”）原样输出，避免为无意义的字符串引入动画。
 */
export function AnimatedNumber({ value, className }: { value: string; className?: string }) {
  const match = value.match(/^(\d+)(\+?)$/)
  const target = match ? Number(match[1]) : null
  const suffix = match?.[2] || undefined
  const ref = useRef<HTMLSpanElement>(null)
  const [display, setDisplay] = useState(target ?? 0)

  useEffect(() => {
    if (target === null || !ref.current || !('IntersectionObserver' in window)) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame = 0
    const observer = new IntersectionObserver(
      entries => {
        if (!entries.some(entry => entry.isIntersecting)) return
        observer.disconnect()
        setDisplay(0)
        frame = window.requestAnimationFrame(() => {
          frame = window.requestAnimationFrame(() => setDisplay(target))
        })
      },
      { threshold: 0.4 },
    )
    observer.observe(ref.current)
    return () => {
      observer.disconnect()
      window.cancelAnimationFrame(frame)
    }
  }, [target])

  if (target === null) return <span className={className}>{value}</span>

  return (
    <span ref={ref} className={className} aria-label={value}>
      <span aria-hidden="true">
        <NumberFlow
          value={display}
          locales="zh-CN"
          format={{ useGrouping: false }}
          suffix={suffix}
          respectMotionPreference
        />
      </span>
    </span>
  )
}
