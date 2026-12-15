'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { aboutNavigation } from '@/lib/constants'
import { dict, localeHref, type Locale } from '@/lib/i18n'

const labelsEn: Record<string, string> = {
  '/about': 'Company profile',
  '/about/qualifications': 'Qualifications',
  '/contact': 'Contact & visit',
}

export function AboutNav() {
  const path = usePathname()
  const locale: Locale = path.startsWith('/en') ? 'en' : 'zh'
  const base = localeHref('/about', locale)
  if (path !== base && !path.startsWith(`${base}/`)) return null
  return (
    <nav className="about-nav" aria-label={dict(locale).aboutNav}>
      <div className="container">
        {aboutNavigation.map(n => {
          const href = localeHref(n.href, locale)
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
