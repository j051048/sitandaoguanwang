'use client'

import { useEffect, useState } from 'react'
import { ArrowUp } from 'lucide-react'
import type { Locale } from '@/lib/i18n'

/**
 * 顶栏与回到顶部按钮的滚动状态（rAF 节流）。
 * 入场动画改由各区块的 MotionStagger 负责：SSR 首帧永不隐藏，
 * 彻底移除历史上对已水合 DOM 的 data-reveal 改写（避免水合不匹配与整页空白）。
 */
export function SiteMotion({ locale }: { locale: Locale }) {
  const [showTop, setShowTop] = useState(false)

  useEffect(() => {
    let raf = 0
    let scrolled = false
    let topVisible = false
    const syncScroll = () => {
      raf = 0
      const y = window.scrollY
      const nextScrolled = y > 16
      if (nextScrolled !== scrolled) {
        scrolled = nextScrolled
        document.documentElement.dataset.scrolled = scrolled ? 'true' : 'false'
      }
      const nextTopVisible = y > 480
      if (nextTopVisible !== topVisible) {
        topVisible = nextTopVisible
        setShowTop(nextTopVisible)
      }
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
  }, [])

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
