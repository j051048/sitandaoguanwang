import Link from 'next/link'

export default function NotFound() {
  return (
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
  )
}
