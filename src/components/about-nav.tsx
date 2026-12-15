'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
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
  const locale: Locale = path.startsWith('/en') ? 'en' : 'zh'
  const items = aboutNavigation.map(item => ({ ...item, href: localeHref(item.href, locale) }))
  const onSection = items.some(item => path === item.href || path.startsWith(`${item.href}/`))
  if (!onSection) return null
  return (
    <nav className="about-nav" aria-label={dict(locale).aboutNav}>
      <div className="container">
        {items.map(n => {
          const { href } = n
          const base = localeHref('/about', locale)
          return (
            <Link
              key={href}
              href={href}
              aria-current={path === href || (href !== base && path.startsWith(`${href}/`)) ? 'page' : undefined}
            >
              {locale === 'en' ? labelsEn[n.href] || n.label : n.label}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
