import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Header } from './header'
import { Footer } from './footer'
import { Analytics } from './analytics'
import { Rum } from './rum'
import { SkipLink } from './skip-link'
import { SiteMotion } from './site-motion'
import { PointerGlow } from './pointer-glow'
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
import './catalog-updates.css'
import '../app/(site)/sitandao-content.css'
import './premium.css'

export const siteMetadata: Metadata = {
  metadataBase: new URL(siteURL()),
  title: {
    default: '斯坦道科学仪器|原位营养盐分析仪|原位多参数分析仪|海洋生态监测浮标|海洋监测|防灾减灾|赤潮预警|海洋观测',
    template: '%s | 斯坦道',
  },
  description: '厦门斯坦道成立于2002年，是国内领先的海洋生态监测传感器和入海口在线监测仪器的创新企业。10多年来，在原位传感器、近岸海域生态环境浮标、海洋牧场监测、入海口与海洋防灾减灾监测方面进行大量科技创新和产业化，已形成海洋立体监测能力，为生态环境、海洋环境及食品安全监管等单位提供专业、严谨、全面的解决方案和数字化服务。',
  keywords: ['斯坦道科学仪器', '原位营养盐分析仪', '原位多参数分析仪', '海洋生态监测浮标', '海洋监测', '防灾减灾', '赤潮预警', '海洋观测'],
  applicationName: '斯坦道科学仪器',
  authors: [{ name: '厦门斯坦道科学仪器股份有限公司' }],
  icons: {
    icon: [{ url: '/favicon.ico', sizes: 'any' }, { url: '/icon.png', type: 'image/png', sizes: '64x64' }],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  robots: { index: process.env.SITE_INDEXABLE === 'true', follow: process.env.SITE_INDEXABLE === 'true' },
}

export async function SiteLayout({ children, locale }: { children: React.ReactNode; locale: Locale }) {
  const [settings, catalog] = await Promise.all([getSettings(), getCatalog()])
  return <html lang={locale === 'en' ? 'en' : 'zh-CN'} data-scroll-behavior="smooth"><body className="public-site">
    <SkipLink />
    <Suspense fallback={<div className="header-placeholder" />}><Header /></Suspense>
    {catalog.status === 'unavailable' && <div className="service-status" role="status">{locale === 'en' ? 'Product information is temporarily unavailable. Please try again shortly.' : '产品资料暂时无法加载，请稍后重试。'}</div>}
    <JsonLd data={organizationJsonLd(siteURL(), settings)} />
    <JsonLd data={websiteJsonLd(siteURL())} />
    <main id="main">{children}</main>
    <Footer settings={settings} locale={locale} />
    <Analytics />
    <Rum />
    <PointerGlow />
    <Suspense fallback={null}><SiteMotion locale={locale} /></Suspense>
  </body></html>
}
