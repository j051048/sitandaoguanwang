'use client'
import { usePathname } from 'next/navigation'
import { dict, type Locale } from '@/lib/i18n'

/** 跳过导航直达正文的链接：聚焦时可见，需要跟随当前语言。 */
export function SkipLink() {
  const pathname = usePathname()
  const locale: Locale = pathname.startsWith('/en') ? 'en' : 'zh'
  return <a className="skip-link" href="#main">{dict(locale).skipLink}</a>
}
