'use client'

import { useEffect, useRef, useState, type ComponentType } from 'react'

type FlowComponent = ComponentType<{
  value: number
  locales: string
  format: { useGrouping: boolean }
  suffix?: string
  respectMotionPreference: boolean
}>

/**
 * 数字翻牌：SSR 直接输出真实数值，水合后进入视口才滚动到目标值。
 * 非纯数字（例如“国家级”）与手机 / 平板 / 减少动效环境直接静态输出；
 * 只有桌面精细指针设备滚动到该处时才按需下载 NumberFlow 并播放一次翻牌动画。
 * 这样首屏不加载整块数字动画运行时（原为首页初始包中最大的独立库）。
 */
export function AnimatedNumber({ value, className }: { value: string; className?: string }) {
  const match = value.match(/^(\d+)(\+?)$/)
  const target = match ? Number(match[1]) : null
  const suffix = match?.[2] || undefined
  const ref = useRef<HTMLSpanElement>(null)
  const [display, setDisplay] = useState(target ?? 0)
  const [Flow, setFlow] = useState<FlowComponent | null>(null)

  useEffect(() => {
    if (target === null || !ref.current || !('IntersectionObserver' in window)) return
    if (window.matchMedia('(max-width: 700px), (hover: none) and (pointer: coarse), (prefers-reduced-motion: reduce)').matches) return
    let cancelled = false
    let frame = 0
    const observer = new IntersectionObserver(
      entries => {
        if (!entries.some(entry => entry.isIntersecting)) return
        observer.disconnect()
        void import('@number-flow/react')
          .then(({ default: NumberFlow }) => {
            if (cancelled) return
            setFlow(() => NumberFlow as unknown as FlowComponent)
            setDisplay(0)
            frame = window.requestAnimationFrame(() => {
              frame = window.requestAnimationFrame(() => setDisplay(target))
            })
          })
          .catch(() => {})
      },
      { threshold: 0.4 },
    )
    observer.observe(ref.current)
    return () => {
      cancelled = true
      observer.disconnect()
      window.cancelAnimationFrame(frame)
    }
  }, [target])

  if (target === null) return <span className={className}>{value}</span>

  return (
    <span ref={ref} className={className} aria-label={value}>
      <span aria-hidden="true">
        {Flow ? (
          <Flow
            value={display}
            locales="zh-CN"
            format={{ useGrouping: false }}
            suffix={suffix}
            respectMotionPreference
          />
        ) : value}
      </span>
    </span>
  )
}
