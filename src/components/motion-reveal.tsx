'use client'

import { createElement, useEffect, useRef, type ReactNode } from 'react'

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
 * 仅在桌面精细指针且未开启“减少动态效果”时，用浏览器原生 Web Animations API
 * 播放一次 transform / opacity 动画。手机 / 平板 / 触屏直接静态呈现：
 * 既省掉动画运行时与动画库下载，也让移动端首屏与滚动更稳定。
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
    if (typeof root.animate !== 'function') return
    if (window.matchMedia('(max-width: 700px), (hover: none) and (pointer: coarse), (prefers-reduced-motion: reduce)').matches) return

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
          target.animate(
            [
              { opacity: 0, transform: `translate3d(0, ${distance}px, 0)` },
              { opacity: 1, transform: 'translate3d(0, 0, 0)' },
            ],
            {
              duration: 720,
              delay: (delay + index * stagger) * 1000,
              easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
              fill: 'backwards',
            },
          )
        })
      },
      { threshold: 0.12, rootMargin: '0px 0px -5% 0px' },
    )
    observer.observe(root)
    return () => observer.disconnect()
  }, [delay, distance, stagger])

  return createElement(as, { ref, className }, children)
}
