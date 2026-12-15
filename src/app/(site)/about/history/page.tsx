import { AboutShell } from '@/components/spaq/about-shell'
import { PageBanner } from '@/components/spaq/page-banner'
import { spaqHistory } from '@/lib/spaq-content'
import { spaqMetadata } from '@/lib/spaq-meta'
import { spaqBanner } from '@/lib/spaq-site'

export const metadata = spaqMetadata({
  title: '发展历程',
  description: '斯坦道发展历程：从食品安全快速检测到海洋生态监测，再到数字环保与海洋生态综合监测。',
  path: '/about/history',
})

export default function HistoryPage() {
  return (
    <>
      <PageBanner
        image={spaqBanner.about}
        alt="斯坦道发展历程"
        crumbs={[{ label: '关于我们', href: '/about' }, { label: '发展历程' }]}
      />
      <div className="spq-page-content">
        <AboutShell active="/about/history" title="发展历程">
          <div className="spq-history-layout">
            <figure className="spq-history-infographic">
              <img src="/spaq/brand/history.webp" alt="斯坦道发展历程时间轴" width={663} height={904} />
            </figure>
            <ol className="spq-timeline">
              {spaqHistory.map(item => (
                <li key={item.year}>
                  <strong>{item.year}</strong>
                  <span>{item.text}</span>
                </li>
              ))}
            </ol>
          </div>
        </AboutShell>
      </div>
    </>
  )
}
