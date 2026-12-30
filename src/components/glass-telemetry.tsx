'use client'

import LiquidGlass from 'liquid-glass-react'
import type { Locale } from '@/lib/i18n'

/**
 * 首页英雄区的液态玻璃数据卡（liquid-glass-react）。
 * 全站只保留这一处真实的 SVG 位移折射：它悬停在主视觉上最有表现力，
 * 同时避免多个 backdrop-filter/SVG filter 叠加拖慢滚动。
 */
export function GlassTelemetry({ locale }: { locale: Locale }) {
  const en = locale === 'en'
  return (
    <div className="hero-telemetry-slot" aria-label={en ? 'iSEA STD 900 highlights' : 'iSEA STD 900 核心特性'}>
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
      </LiquidGlass>
    </div>
  )
}
