'use client'

import { createElement, useEffect, useRef, type ReactNode } from 'react'
import { animate } from 'motion'

type MotionStaggerProps = {
  children: ReactNode
  className?: string
  as?: 'div' | 'ul' | 'ol'
  stagger?: number
  delay?: number
  distance?: number
}

/**
 * 渐进增强的入场编排：服务端首帧保持 100% 可见（无脚本、打印、截图均安全），
 * 客户端仅在元素进入视口后用 Motion 驱动一次 transform / opacity 动画。
 * 只改合成层属性，不触发布局重排；系统开启“减少动态效果”时完全跳过。
 */
export function MotionStagger({
  children,
  className,
  as = 'div',
  stagger = 0.08,
  delay = 0,
  distance = 26,
}: MotionStaggerProps) {
  const ref = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const root = ref.current
    if (!root || !('IntersectionObserver' in window)) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let played = false
    const observer = new IntersectionObserver(
      entries => {
        if (played || !entries.some(entry => entry.isIntersecting)) return
        played = true
        observer.disconnect()
        const targets = Array.from(root.children).filter(
          (child): child is HTMLElement => child instanceof HTMLElement,
        )
        targets.forEach((target, index) => {
          target.style.opacity = '0'
          target.style.transform = `translate3d(0, ${distance}px, 0)`
          target.style.willChange = 'transform, opacity'
          animate(
            target,
            { opacity: [0, 1], y: [distance, 0] },
            {
              duration: 0.72,
              delay: delay + index * stagger,
              ease: [0.22, 1, 0.36, 1] as const,
            },
          ).finished.then(() => {
            target.style.removeProperty('will-change')
          }).catch(() => {})
        })
      },
      { threshold: 0.12, rootMargin: '0px 0px -5% 0px' },
    )
    observer.observe(root)
    return () => observer.disconnect()
  }, [delay, distance, stagger])

  return createElement(as, { ref, className }, children)
}
