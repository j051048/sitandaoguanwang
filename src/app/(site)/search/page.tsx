import { Suspense } from 'react'
import { PageBanner } from '@/components/spaq/page-banner'
import { SearchClient } from '@/components/spaq/search-client'
import { spaqMetadata } from '@/lib/spaq-meta'
import { spaqBanner } from '@/lib/spaq-site'

export const metadata = spaqMetadata({
  title: '站内搜索',
  description: '搜索斯坦道产品、解决方案、典型案例与公司新闻。',
  path: '/search',
})

export default function SearchPage() {
  return (
    <>
      <PageBanner image={spaqBanner.legal} alt="搜索" crumbs={[{ label: '站内搜索' }]} />
      <div className="spq-page-content">
        <div className="spq-container">
          <h1 className="spq-sr-only">站内搜索</h1>
          <div className="spq-suspense-slot">
            <Suspense fallback={<p className="spq-empty">正在加载搜索…</p>}>
              <SearchClient />
            </Suspense>
          </div>
        </div>
      </div>
    </>
  )
}
