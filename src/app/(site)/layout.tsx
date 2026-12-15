import type { Metadata, Viewport } from 'next'
import { siteURL } from '@/lib/constants'
import { spaqMeta } from '@/lib/spaq-site'
import { SiteFooter } from '@/components/spaq/site-footer'
import { SiteHeader } from '@/components/spaq/site-header'
import './spaq.css'

export const metadata: Metadata = {
  metadataBase: new URL(siteURL()),
  title: {
    default: spaqMeta.title,
    template: '%s | 斯坦道',
  },
  description: spaqMeta.description,
  keywords: [...spaqMeta.keywords],
  applicationName: '斯坦道科学仪器',
  icons: {
    icon: [{ url: '/spaq/brand/favicon-64.png', type: 'image/png', sizes: '64x64' }],
    apple: [{ url: '/spaq/brand/apple-touch-icon.png', sizes: '180x180' }],
  },
  openGraph: {
    type: 'website',
    locale: 'zh_CN',
    siteName: '斯坦道',
    title: spaqMeta.title,
    description: spaqMeta.description,
    images: [{ url: spaqMeta.defaultImage }],
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#214d97',
}

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>
        <div className="spq-site">
          <SiteHeader />
          <main id="main" className="spq-main">
            {children}
          </main>
          <SiteFooter />
        </div>
      </body>
    </html>
  )
}
