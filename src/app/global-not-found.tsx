import type { Metadata } from 'next'
import Link from 'next/link'
import './(site)/globals.css'
import './(site)/refinements.css'
import '../components/site-refinements.css'

export const metadata: Metadata = {
  title: '页面未找到 | 斯坦道',
  description: '您访问的页面不存在，可能是链接已更新。',
  robots: { index: false, follow: false },
}

export default function GlobalNotFound() {
  return (
    <html lang="zh-CN">
      <body>
        <header className="error-global-header">
          <Link href="/" aria-label="斯坦道首页">
          <img src="/spaq/brand/header-logo.webp" alt="斯坦道" width={171} height={45} />
          </Link>
        </header>
        <main className="error-section">
          <div className="container">
            <p className="eyebrow">404 / PAGE NOT FOUND</p>
            <h1>页面未找到 / Page not found</h1>
            <p>链接可能已经更新。您可以回到首页，或前往产品中心继续浏览。<br />The link may have changed. Return to the homepage or browse the product catalogue.</p>
            <div className="button-row">
              <Link className="button button-primary" href="/">返回首页 / Home</Link>
              <Link className="button button-outline" href="/products">浏览产品 / Products</Link>
            </div>
          </div>
        </main>
        <footer className="error-global-footer">
          <span>© 2026 厦门斯坦道科学仪器股份有限公司</span>
          <span><Link href="/privacy">隐私声明</Link> · <Link href="/terms">服务条款</Link></span>
        </footer>
      </body>
    </html>
  )
}
