'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { ArrowUp } from 'lucide-react'
import type { Locale } from '@/lib/i18n'

/**
 * 轻量精工交互控制器（零第三方依赖）：
 * 维护顶栏和回到顶部按钮的滚动状态。正文始终直接显示。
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
