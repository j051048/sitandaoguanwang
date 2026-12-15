import Link from 'next/link'
import { dict, localeHref, type Locale } from '@/lib/i18n'
import './catalog-updates.css'

export function CatalogTabs({ active, locale = 'zh', inline = false }: { active: 'products' | 'solutions'; locale?: Locale; inline?: boolean }) {
  const t = dict(locale)
  const en = locale === 'en'
  return (
    <div className={inline ? 'catalog-mode-tabs-wrap catalog-mode-tabs-wrap--inline' : 'catalog-mode-tabs-wrap'}>
      <nav className={inline ? 'catalog-mode-tabs catalog-mode-tabs--inline' : 'catalog-mode-tabs'} aria-label={en ? 'Product and solution catalogue' : '产品与解决方案目录'}>
        <Link href={localeHref('/products', locale)} aria-current={active === 'products' ? 'page' : undefined}>{t.productsTitle}</Link>
        <Link href={localeHref('/solutions', locale)} aria-current={active === 'solutions' ? 'page' : undefined}>{t.solutionsTitle}</Link>
      </nav>
    </div>
  )
}
