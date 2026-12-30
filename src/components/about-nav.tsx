'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'
import { aboutNavigation } from '@/lib/constants'
import { dict, localeHref, type Locale } from '@/lib/i18n'

const labelsEn: Record<string, string> = {
  '/about': 'Company profile',
  '/about/qualifications': 'Qualifications & partnerships',
  '/research': 'Research & engineering',
  '/support': 'Services & support',
  '/contact': 'Contact & visit',
}

export function AboutNav() {
  const path = usePathname()
  const navRef = useRef<HTMLDivElement>(null)
  const locale: Locale = path.startsWith('/en') ? 'en' : 'zh'
  const items = aboutNavigation.map(item => ({ ...item, href: localeHref(item.href, locale), englishLabel: labelsEn[item.href] }))
  const onSection = items.some(item => path === item.href || path.startsWith(`${item.href}/`))

  // On narrow screens the section rail scrolls horizontally: keep the active
  // page in view instead of leaving it clipped at the right edge.
  useEffect(() => {
    const box = navRef.current
    if (!box || box.scrollWidth <= box.clientWidth + 1) return
    const active = box.querySelector<HTMLElement>('a[aria-current="page"]')
    if (!active) return
    const boxRect = box.getBoundingClientRect()
    const activeRect = active.getBoundingClientRect()
    const target = box.scrollLeft + (activeRect.left - boxRect.left) - (box.clientWidth - activeRect.width) / 2
    box.scrollTo({ left: Math.max(0, target), behavior: 'auto' })
  }, [path])

  if (!onSection) return null
  return (
    <nav className="about-nav" aria-label={dict(locale).aboutNav}>
      <div className="container" ref={navRef}>
        {items.map(n => {
          const { href } = n
          const base = localeHref('/about', locale)
          return (
            <Link
              key={href}
              href={href}
              aria-current={path === href || (href !== base && path.startsWith(`${href}/`)) ? 'page' : undefined}
            >
              {locale === 'en' ? n.englishLabel || n.label : n.label}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
