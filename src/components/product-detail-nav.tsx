'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'

type SectionId = 'introduction' | 'parameters' | 'cases'

type Props = {
  navLabel: string
  introLabel?: string
  parametersLabel: string
  casesLabel: string
  askLabel: string
  contactHref: string
}

export function ProductInquiryLink({ contactHref, askLabel, stuck }: Pick<Props, 'contactHref' | 'askLabel'> & { stuck?: boolean }) {
  return <Link href={contactHref}
    className={stuck === undefined ? 'button button-primary' : 'detail-nav-cta' + (stuck ? ' is-visible' : '')}
    tabIndex={stuck === false ? -1 : undefined} aria-hidden={stuck === false || undefined}>
    <span>{askLabel}</span>
    <ArrowUpRight size={stuck === undefined ? 18 : 15} aria-hidden="true" />
  </Link>
}

/**
 * 产品详情智能吸顶栏：
 * - <nav> 放置“产品介绍 / 规格概览 / 应用案例”三个平铺章节锚点
 * - 滚动自动高亮当前阅读章节，越过首屏咨询按钮后右侧柔和浮现快捷咨询入口
 */
export function ProductDetailNav({ navLabel, introLabel, parametersLabel, casesLabel, askLabel, contactHref }: Props) {
  const [active, setActive] = useState<SectionId | null>(null)
  const [stuck, setStuck] = useState(false)

  useEffect(() => {
    const ids: SectionId[] = introLabel ? ['introduction', 'parameters', 'cases'] : ['parameters', 'cases']
    let raf = 0
    const sync = () => {
      raf = 0
      const overviewEl = document.getElementById('overview')
      if (overviewEl) {
        const rect = overviewEl.getBoundingClientRect()
        setStuck(rect.bottom < 130)
      }
      const marker = 180
      let current: SectionId | null = null
      for (const id of ids) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= marker) current = id
      }
      setActive(current)
    }
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(sync)
    }
    sync()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (raf) window.cancelAnimationFrame(raf)
    }
  }, [introLabel])

  return (
    <div className="detail-nav-bar" data-stuck={stuck ? 'true' : 'false'}>
      <div className="container detail-nav-inner">
        <nav className="detail-nav" aria-label={navLabel}>
          {introLabel && <a href="#introduction" aria-current={active === 'introduction' ? 'location' : undefined}>{introLabel}</a>}
          <a href="#parameters" aria-current={active === 'parameters' ? 'location' : undefined}>{parametersLabel}</a>
          <a href="#cases" aria-current={active === 'cases' ? 'location' : undefined}>{casesLabel}</a>
        </nav>
        <ProductInquiryLink {...{ askLabel, contactHref, stuck }} />
      </div>
    </div>
  )
}
