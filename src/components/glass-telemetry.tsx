'use client'

import { Suspense, lazy, useEffect, useState, type ReactNode } from 'react'
import type { Locale } from '@/lib/i18n'

const LiquidGlass = lazy(() => import('liquid-glass-react'))
const DESKTOP_GLASS_QUERY = '(min-width: 701px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)'

/**
 * 首页英雄区的液态玻璃数据卡（liquid-glass-react）。
 * 全站只保留这一处真实的 SVG 位移折射：桌面精细指针设备才按需加载该库；
 * 手机 / 平板 / 减少动效环境直接展示同样构图的静态玻璃卡，不下载 150KB 动画库，
 * 也不创建 SVG 位移滤镜和 backdrop-filter，从根源上消除滚动掉帧。
 */
export function GlassTelemetry({ locale }: { locale: Locale }) {
  const en = locale === 'en'
  const [enhanced, setEnhanced] = useState(false)

  useEffect(() => {
    const query = window.matchMedia(DESKTOP_GLASS_QUERY)
    const sync = () => setEnhanced(query.matches)
    sync()
    query.addEventListener('change', sync)
    return () => query.removeEventListener('change', sync)
  }, [])

  const content: ReactNode = (
    <div className="hero-glass">
      <div className="hero-glass__top">
        <span className="hero-glass__signal" aria-hidden="true"><i /><i /><i /></span>
        <span>iSEA · STD 900</span>
        <span className="hero-glass__tag">{en ? 'Flagship' : '重点产品'}</span>
      </div>
      <div className="hero-glass__metric">
        <strong>5</strong>
        <span>{en ? 'nutrients in one run' : '项营养盐 · 同步检测'}</span>
      </div>
      <div className="hero-glass__bars" aria-hidden="true">
        <i /><i /><i /><i /><i />
      </div>
      <p>
        {en
          ? 'Underway and laboratory analysis, engineered for trace-level confidence.'
          : '走航与实验室双场景，让海水营养盐监测更轻、更准、更连续。'}
      </p>
      <div className="hero-glass__foot">
        <span>{en ? 'Auto filtration' : '自动过滤'}</span>
        <span>{en ? 'Auto injection' : '自动进样'}</span>
        <span>{en ? 'Auto QC' : '自动质控'}</span>
      </div>
    </div>
  )

  return (
    <div className="hero-telemetry-slot" aria-label={en ? 'iSEA STD 900 highlights' : 'iSEA STD 900 核心特性'}>
      {enhanced ? (
        <Suspense fallback={<div className="hero-glass-fallback">{content}</div>}>
          <LiquidGlass
            className="hero-glass-root"
            displacementScale={34}
            blurAmount={0.12}
            saturation={155}
            elasticity={0.12}
            cornerRadius={28}
            padding="24px 26px"
            style={{ maxWidth: 396 }}
          >
            {content}
          </LiquidGlass>
        </Suspense>
      ) : (
        <div className="hero-glass-fallback">{content}</div>
      )}
    </div>
  )
}
