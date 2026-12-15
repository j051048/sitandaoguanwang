'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { ArrowUp } from 'lucide-react'
import type { Locale } from '@/lib/i18n'

const REVEAL_SELECTOR = [
  '.section-heading',
  '.home-industry-card',
  '.capability-stat-card',
  '.home-school__steps li',
  '.product-card',
  '.story-card',
  '.product-intro-card',
  '.product-case-card',
  '.solution-card',
  '.industry-item',
].join(', ')

/**
 * 轻量精工交互控制器（零第三方依赖）：
 * 1. 顶栏与回到顶部按钮的滚动状态；
 * 2. 渐进增强的视口入场：仅对首屏以下元素临时标记待入场，
 *    默认首帧/无脚本/截图始终 100% 可见，并在 3 秒后自动兜底。
 */
export function SiteMotion({ locale }: { locale: Locale }) {
  const pathname = usePathname()
  const [showTop, setShowTop] = useState(false)

  useEffect(() => {
    let raf = 0
    const syncScroll = () => {
      raf = 0
      const y = window.scrollY
      document.documentElement.dataset.scrolled = y > 16 ? 'true' : 'false'
      setShowTop(y > 480)
    }
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(syncScroll)
    }
    syncScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (raf) window.cancelAnimationFrame(raf)
    }
  }, [pathname])

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const main = document.getElementById('main')
    if (!main) return

    let observer: IntersectionObserver | null = null
    let revealFrame = 0
    let scrollFrame = 0
    let hashTimer = 0
    const pending = new Set<HTMLElement>()

    const show = (element: HTMLElement) => {
      element.dataset.reveal = 'visible'
      pending.delete(element)
      observer?.unobserve(element)
    }
    const showAll = () => {
      for (const element of [...pending]) show(element)
    }
    // 快速滚动或锚点跳转时兜底显现视口内元素；不把尚未到达的元素提前显示，
    // 这样延迟向下浏览仍能获得完整的视口入场节奏。
    const settleInView = () => {
      scrollFrame = 0
      const viewport = window.innerHeight
      for (const element of [...pending]) {
        const rect = element.getBoundingClientRect()
        if (rect.top <= viewport * 1.02 && rect.bottom >= -80) show(element)
      }
    }
    const onScroll = () => {
      if (!scrollFrame) scrollFrame = window.requestAnimationFrame(settleInView)
    }
    const onHashJump = () => showAll()

    if (!('IntersectionObserver' in window)) return

    revealFrame = window.requestAnimationFrame(() => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
      const fold = window.innerHeight * 0.94
      const nodes = Array.from(main.querySelectorAll<HTMLElement>(REVEAL_SELECTOR))
      for (const element of nodes) {
        if (element.dataset.reveal === 'visible') continue
        const rect = element.getBoundingClientRect()
        if (rect.width === 0 || rect.height === 0 || rect.top <= fold) continue
        const parent = element.parentElement
        const siblings = parent ? Array.from(parent.children).filter(child => child.matches(REVEAL_SELECTOR)) : []
        const column = Math.max(0, siblings.indexOf(element))
        const delay = Math.min(160, column * 45)
        element.style.setProperty('--reveal-delay', `${delay}ms`)
        element.dataset.reveal = 'pending'
        pending.add(element)
      }
      if (!pending.size) return
      observer = new IntersectionObserver(
        entries => {
          for (const entry of entries) {
            if (entry.isIntersecting) show(entry.target as HTMLElement)
          }
        },
        { threshold: 0.08, rootMargin: '0px 0px -32px 0px' },
      )
      pending.forEach(element => observer?.observe(element))
      window.addEventListener('scroll', onScroll, { passive: true })
      window.addEventListener('hashchange', onHashJump)
      if (window.location.hash) hashTimer = window.setTimeout(onHashJump, 250)
    })

    return () => {
      window.cancelAnimationFrame(revealFrame)
      window.cancelAnimationFrame(scrollFrame)
      window.clearTimeout(hashTimer)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('hashchange', onHashJump)
      pending.forEach(element => {
        if (element.dataset.reveal === 'pending') element.dataset.reveal = 'visible'
      })
      observer?.disconnect()
    }
  }, [pathname])

  return (
    <button
      type="button"
      className={`back-to-top${showTop ? ' is-visible' : ''}`}
      aria-label={locale === 'en' ? 'Back to top' : '返回顶部'}
      title={locale === 'en' ? 'Back to top' : '返回顶部'}
      tabIndex={showTop ? 0 : -1}
      onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })}
    >
      <ArrowUp size={18} aria-hidden="true" />
    </button>
  )
}
