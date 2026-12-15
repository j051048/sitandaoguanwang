import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Header } from './header'
import { Footer } from './footer'
import { Analytics } from './analytics'
import { Rum } from './rum'
import { SkipLink } from './skip-link'
import { SiteMotion } from './site-motion'
import { getCatalog, getSettings } from '@/lib/catalog'
import { siteURL } from '@/lib/constants'
import { organizationJsonLd, websiteJsonLd } from '@/lib/structured-data'
import { JsonLd } from './json-ld'
import type { Locale } from '@/lib/i18n'
import '../app/(site)/globals.css'
import '../app/(site)/refinements.css'
import './site-refinements.css'
import './site-precision.css'
import './selection-layout.css'

export const siteMetadata: Metadata = {
  metadataBase: new URL(siteURL()),
  title: { default: '中合众科技 | 行业数字监管与智能检测', template: '%s | 中合众科技' },
  description: '厦门中合众科技聚焦行业数字监管与智能检测，为公检行业、食品安全、农业执法和工业在线提供设备、平台与技术服务。',
  icons: {
    icon: [{ url: '/favicon.ico', sizes: 'any' }, { url: '/icon.png', type: 'image/png', sizes: '64x64' }],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  robots: { index: process.env.SITE_INDEXABLE === 'true', follow: process.env.SITE_INDEXABLE === 'true' },
}

export async function SiteLayout({ children, locale }: { children: React.ReactNode; locale: Locale }) {
  const [settings, catalog] = await Promise.all([getSettings(), getCatalog()])
  return <html lang={locale === 'en' ? 'en' : 'zh-CN'} data-scroll-behavior="smooth"><body>
    <SkipLink />
    <Suspense fallback={<div className="header-placeholder" />}><Header /></Suspense>
    {catalog.status === 'unavailable' && <div className="service-status" role="status">{locale === 'en' ? 'Product information is temporarily unavailable. Please try again shortly.' : '产品资料暂时无法加载，请稍后重试。'}</div>}
    <JsonLd data={organizationJsonLd(siteURL(), settings)} />
    <JsonLd data={websiteJsonLd(siteURL())} />
    <main id="main">{children}</main>
    <Footer settings={settings} locale={locale} />
    <Analytics />
    <Rum />
    <Suspense fallback={null}><SiteMotion locale={locale} /></Suspense>
  </body></html>
}
