'use client'

import { useEffect } from 'react'

const SPOT_SELECTOR = [
  '.home-flagship__card',
  '.capability-stat-card',
  '.home-industry-card',
  '.home-about-card',
  '.product-card',
  '.story-card',
  '.contact-method',
].join(',')

/**
 * 指针跟随高光（参考 react-bits / Magic UI 的 spotlight 交互）：
 * 一个全局被动监听器，只为当前悬停的卡片写入两个 CSS 变量，不创建任何 React 状态。
 */
export function PointerGlow() {
  useEffect(() => {
    if (window.matchMedia('(hover: none), (pointer: coarse)').matches) return
    let frame = 0
    let pending: { element: HTMLElement; x: number; y: number } | null = null

    const apply = () => {
      frame = 0
      if (!pending) return
      pending.element.style.setProperty('--spot-x', `${pending.x}px`)
      pending.element.style.setProperty('--spot-y', `${pending.y}px`)
      pending = null
    }

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      const target = event.target instanceof Element ? event.target.closest<HTMLElement>(SPOT_SELECTOR) : null
      if (!target) return
      const rect = target.getBoundingClientRect()
      pending = { element: target, x: event.clientX - rect.left, y: event.clientY - rect.top }
      if (!frame) frame = window.requestAnimationFrame(apply)
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])

  return null
}
