'use client'

import Link from 'next/link'
import { spaqBrand } from '@/lib/spaq-site'

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <section className="spq-not-found">
      <div className="spq-container">
        <p className="spq-code">500</p>
        <h1>页面暂时无法加载</h1>
        <p>
          请稍后重试。业务咨询可拨打全国热线{' '}
          <a href={`tel:${spaqBrand.hotline}`}>{spaqBrand.hotline}</a>。
        </p>
        <div className="spq-about-links spq-about-links--center">
          <button type="button" className="spq-btn spq-btn--primary" onClick={() => reset()}>
            重新加载
          </button>
          <Link href="/" className="spq-btn">
            返回首页
          </Link>
        </div>
      </div>
    </section>
  )
}
