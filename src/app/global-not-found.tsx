import type { Metadata } from 'next'
import Link from 'next/link'
import { SiteFooter } from '@/components/spaq/site-footer'
import { SiteHeader } from '@/components/spaq/site-header'
import './(site)/spaq.css'

export const metadata: Metadata = {
  title: '页面未找到 | 斯坦道',
  description: '您访问的页面不存在，可能是链接已更新。',
  robots: { index: false, follow: false },
}

export default function GlobalNotFound() {
  return (
    <html lang="zh-CN">
      <body>
        <div className="spq-site">
          <SiteHeader />
          <main id="main" className="spq-main">
            <section className="spq-not-found">
              <div className="spq-container">
                <p className="spq-code">404</p>
                <h1>页面未找到</h1>
                <p>您访问的页面可能已经移动或删除，请返回首页，或浏览产品中心。</p>
                <div className="spq-about-links spq-about-links--center">
                  <Link href="/" className="spq-btn spq-btn--primary">
                    返回首页
                  </Link>
                  <Link href="/products" className="spq-btn">
                    浏览产品
                  </Link>
                </div>
              </div>
            </section>
          </main>
          <SiteFooter />
        </div>
      </body>
    </html>
  )
}
