'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { ChevronDown, Menu, MessageCircle, Search, X } from 'lucide-react'
import {
  spaqAboutNav,
  spaqBrand,
  spaqCaseMenu,
  spaqPrimaryNav,
  spaqProductMenu,
  type SpaqNavItem,
} from '@/lib/spaq-site'

const menus: Record<NonNullable<SpaqNavItem['menu']>, { label: string; href: string }[]> = {
  products: spaqProductMenu,
  cases: spaqCaseMenu,
  about: spaqAboutNav,
}

function isActive(pathname: string, href: string) {
  if (href === '/') return pathname === '/'
  return pathname === href || pathname.startsWith(`${href}/`)
}

export function SiteHeader() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [open])

  return (
    <header className="spq-header">
      <div className="spq-header-inner">
        <Link href="/" className="spq-logo" aria-label="斯坦道官网首页">
          <img src={spaqBrand.logo} alt="斯坦道" width={1494} height={390} />
          <span className="spq-logo-names">
            <span>{spaqBrand.partnerName}</span>
            <span>{spaqBrand.companyName}</span>
          </span>
        </Link>

        <nav className="spq-nav" aria-label="主导航">
          <ul>
            {spaqPrimaryNav.map(item => {
              const active = isActive(pathname, item.href)
              const submenu = item.menu ? menus[item.menu] : null
              return (
                <li key={item.href} className={`spq-nav-item${active ? ' is-active' : ''}${submenu ? ' has-menu' : ''}`}>
                  <Link
                    href={item.href}
                    className="spq-nav-link"
                    aria-current={active ? 'page' : undefined}
                  >
                    {item.label}
                    {submenu ? <ChevronDown aria-hidden="true" size={15} /> : null}
                  </Link>
                  {submenu ? (
                    <div className="spq-dropdown">
                      <div className="spq-dropdown-inner">
                        {submenu.map(link => (
                          <Link key={link.href} href={link.href} className="spq-dropdown-link">
                            {link.label}
                          </Link>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="spq-header-tools">
          <div className="spq-wechat">
            <button type="button" className="spq-icon-button" aria-label="微信公众号二维码">
              <MessageCircle aria-hidden="true" size={20} />
            </button>
            <div className="spq-wechat-pop">
              <img src={spaqBrand.wechatQr} alt="斯坦道官方微信二维码" width={120} height={120} />
              <span>官方微信</span>
            </div>
          </div>
          <Link href="/search" className="spq-icon-button" aria-label="站内搜索">
            <Search aria-hidden="true" size={20} />
          </Link>
          <button
            type="button"
            className="spq-icon-button spq-menu-button"
            aria-label={open ? '关闭导航' : '打开导航'}
            aria-expanded={open}
            aria-controls="spq-mobile-nav"
            onClick={() => setOpen(value => !value)}
          >
            {open ? <X aria-hidden="true" size={22} /> : <Menu aria-hidden="true" size={22} />}
          </button>
        </div>
      </div>

      {open ? (
        <div id="spq-mobile-nav" className="spq-mobile-shell">
          <button
            type="button"
            className="spq-mobile-backdrop"
            aria-label="关闭导航"
            onClick={() => setOpen(false)}
          />
          <aside className="spq-mobile-panel" role="dialog" aria-modal="true" aria-label="移动端导航">
            <div className="spq-mobile-panel-head">
              <img src={spaqBrand.logo} alt="斯坦道" width={1494} height={390} />
              <button
                type="button"
                className="spq-icon-button"
                aria-label="关闭导航"
                onClick={() => setOpen(false)}
              >
                <X aria-hidden="true" size={22} />
              </button>
            </div>
            <nav aria-label="移动端主导航">
              <ul className="spq-mobile-nav">
                {spaqPrimaryNav.map(item => {
                  const submenu = item.menu ? menus[item.menu] : null
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className={`spq-mobile-link${isActive(pathname, item.href) ? ' is-active' : ''}`}
                        onClick={() => setOpen(false)}
                      >
                        {item.label}
                      </Link>
                      {submenu ? (
                        <div className="spq-mobile-sublinks">
                          {submenu.map(link => (
                            <Link key={link.href} href={link.href} onClick={() => setOpen(false)}>
                              {link.label}
                            </Link>
                          ))}
                        </div>
                      ) : null}
                    </li>
                  )
                })}
              </ul>
            </nav>
            <div className="spq-mobile-contact">
              <p>
                销售热线
                <a href={`tel:${spaqBrand.salesPhone}`}>{spaqBrand.salesPhone}</a>
              </p>
              <p>
                全国热线
                <a href={`tel:${spaqBrand.hotline}`}>{spaqBrand.hotline}</a>
              </p>
              <Link href="/contact" onClick={() => setOpen(false)}>
                在线咨询
              </Link>
            </div>
          </aside>
        </div>
      ) : null}
    </header>
  )
}
