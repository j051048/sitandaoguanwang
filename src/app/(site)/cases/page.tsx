import { Suspense } from 'react'
import { CaseBrowser } from '@/components/spaq/case-browser'
import { PageBanner } from '@/components/spaq/page-banner'
import { spaqMetadata } from '@/lib/spaq-meta'
import { spaqBanner } from '@/lib/spaq-site'
import { spaqCaseGroups, spaqCases } from '@/lib/spaq'

export const metadata = spaqMetadata({
  title: '典型案例',
  description: '斯坦道在海洋生态与防灾减灾、海水养殖监测、水生态环境监测、餐饮智慧管理与食品安全智能管理等领域的应用案例。',
  path: '/cases',
})

export default function CasesPage() {
  return (
    <>
      <PageBanner image={spaqBanner.cases} alt="斯坦道典型案例" crumbs={[{ label: '典型案例' }]} />
      <div className="spq-page-content">
        <div className="spq-container">
          <h1 className="spq-sr-only">典型案例</h1>
          <div className="spq-suspense-slot">
            <Suspense fallback={<p className="spq-empty">正在加载案例…</p>}>
              <CaseBrowser
                groups={spaqCaseGroups}
                items={spaqCases.map(item => ({
                  id: item.id,
                  title: item.title,
                  group: item.group,
                  groupSlug: item.groupSlug,
                  date: item.date,
                  summary: item.summary,
                  coverThumb: item.coverThumb,
                }))}
              />
            </Suspense>
          </div>
        </div>
      </div>
    </>
  )
}
