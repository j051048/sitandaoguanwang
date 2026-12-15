'use client'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname, useSearchParams } from 'next/navigation'
import { Suspense, useEffect, useRef, useState } from 'react'
import { Menu, X, ArrowUpRight, Globe } from 'lucide-react'
import { navigation, navigationEn } from '@/lib/constants'
import { dict, localeHref, localeSwitchHref, type Locale } from '@/lib/i18n'
import { AboutNav } from './about-nav'
import { CompareBasket } from './compare-basket'
import { QuickSearch } from './quick-search'

function LanguageLink({ pathname, locale, mobile = false, onSwitch }: { pathname: string; locale: Locale; mobile?: boolean; onSwitch?: () => void }) {
  const query = useSearchParams()
  const [hash, setHash] = useState('')
  useEffect(() => {
    const update = () => setHash(window.location.hash)
    update()
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [pathname, query])
  const t = dict(locale)
  return <Link prefetch={false} href={localeSwitchHref(pathname, query.toString(), hash, locale === 'en' ? 'zh' : 'en')} onClick={onSwitch} className={`lang-switch ${locale === 'en' ? 'lang-switch-active' : ''}`} title={locale === 'en' ? t.switchToZh : t.switchToEn} aria-label={locale === 'en' ? t.switchToZh : t.switchToEn}><Globe size={14} /><span>{mobile ? (locale === 'en' ? t.switchToZhShort : t.switchToEnShort) : (locale === 'en' ? '中' : 'EN')}</span></Link>
}

function LanguageSwitch(props: Parameters<typeof LanguageLink>[0]) {
  const t = dict(props.locale)
  const target: Locale = props.locale === 'en' ? 'zh' : 'en'
  const label = props.locale === 'en' ? t.switchToZh : t.switchToEn
  const fallback = (
    <Link
      href={localeSwitchHref(props.pathname, '', '', target)}
      onClick={props.onSwitch}
      className={`lang-switch ${props.locale === 'en' ? 'lang-switch-active' : ''}`}
      title={label}
      aria-label={label}
    >
      <Globe size={14} />
      <span>{props.mobile ? (props.locale === 'en' ? t.switchToZhShort : t.switchToEnShort) : (props.locale === 'en' ? '中' : 'EN')}</span>
    </Link>
  )
  return <Suspense fallback={fallback}><LanguageLink {...props} /></Suspense>
}

export function Header() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const panelRef = useRef<HTMLDialogElement>(null)

  // 原生 <dialog> 自带焦点陷阱、Esc 关闭与背景 inert，省掉一整个 radix 对话框运行时。
  useEffect(() => {
    const panel = panelRef.current
    if (!panel) return
    if (open && !panel.open) panel.showModal()
    if (!open && panel.open) panel.close()
  }, [open])
  useEffect(() => {
    const panel = panelRef.current
    if (!panel) return
    const sync = () => setOpen(panel.open)
    panel.addEventListener('close', sync)
    return () => panel.removeEventListener('close', sync)
  }, [])
  const locale: Locale = pathname.startsWith('/en') ? 'en' : 'zh'
  const t = dict(locale)
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`)
  const isNavActive = (href: string) => isActive(href)
  const homeHref = localeHref('/', locale)
  const navItems = (locale === 'en' ? navigationEn : navigation).map(n => ({ label: n.label, href: localeHref(n.href, locale) }))
  const inAbout = isActive(localeHref('/about', locale))
  const contactHref = localeHref('/contact', locale)
  const mobileNavItems = [
    { label: t.home, href: homeHref },
    ...navItems,
    { label: locale === 'en' ? 'Support & Docs' : '服务与资料', href: localeHref('/support', locale) },
    { label: t.contactUs, href: contactHref },
  ]
  const mobileSecondaryItems = locale === 'en'
    ? [
        { label: 'Qualifications & Partners', href: localeHref('/about/qualifications', locale) },
        { label: 'Privacy Policy', href: localeHref('/privacy', locale) },
        { label: 'Terms & Conditions', href: localeHref('/terms', locale) },
      ]
    : [
        { label: '资质与合作', href: localeHref('/about/qualifications', locale) },
        { label: '隐私声明', href: localeHref('/privacy', locale) },
        { label: '服务条款', href: localeHref('/terms', locale) },
      ]

  return <><header className="site-header">
    <div className="header-inner">
      <Link prefetch={false} href={homeHref} className="brand" aria-label={`${t.brandAlt} ${t.home}`}><Image src="/spaq/brand/header-logo.webp" alt={t.brandAlt} width={171} height={45} priority /></Link>
      <nav className="desktop-nav" aria-label={t.mainNav}>
        <Link prefetch={false} href={homeHref} aria-current={pathname === homeHref ? 'page' : undefined}>{t.home}</Link>
        {navItems.map(n => <Link key={n.href} href={n.href} aria-current={(n.href === localeHref('/about', locale) ? inAbout : isNavActive(n.href)) ? 'page' : undefined}>{n.label}</Link>)}
      </nav>
      <div className="header-actions">
        <LanguageSwitch pathname={pathname} locale={locale} />
        <QuickSearch locale={locale} />
        <Link className="header-contact" href={contactHref}>{t.contactUs} <ArrowUpRight size={17} /></Link>
        <button className="icon-button mobile-menu" aria-label={t.openMenu} aria-expanded={open} aria-controls="standards-mobile-panel" onClick={() => setOpen(true)}><Menu /></button>
        <dialog
          id="standards-mobile-panel"
          ref={panelRef}
          className="mobile-panel"
          aria-label={t.siteNav}
          onCancel={event => { event.preventDefault(); setOpen(false) }}
          onClick={event => { if (event.target === event.currentTarget) setOpen(false) }}
        >
          <div className="mobile-panel-top">
            <span className="mobile-panel-title">{locale === 'en' ? 'Standards' : '斯坦道'}</span>
            <button className="icon-button" aria-label={t.closeMenu} onClick={() => setOpen(false)}><X /></button>
          </div>
          <div style={{ padding: '12px 6px', borderBottom: '1px solid var(--line)' }}>
            <LanguageSwitch pathname={pathname} locale={locale} mobile onSwitch={() => setOpen(false)} />
          </div>
          <Link className="mobile-contact-cta" href={contactHref} onClick={() => setOpen(false)}>
            {t.contactUs} <ArrowUpRight size={18} />
          </Link>
          <nav aria-label={t.mobileNav}>
            {mobileNavItems.map(n => <Link key={n.href} href={n.href} onClick={() => setOpen(false)}>{n.label}<ArrowUpRight size={17} /></Link>)}
          </nav>
          <nav className="mobile-panel-secondary" aria-label={locale === 'en' ? 'More pages' : '更多页面'}>
            {mobileSecondaryItems.map(n => <Link key={n.href} href={n.href} onClick={() => setOpen(false)}>{n.label}</Link>)}
          </nav>
        </dialog>
      </div>
    </div>
  </header><AboutNav /><CompareBasket /></>
}
