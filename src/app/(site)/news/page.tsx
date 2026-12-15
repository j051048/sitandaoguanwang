import { NewsArchive } from '@/components/spaq/news-archive'
import { PageBanner } from '@/components/spaq/page-banner'
import { spaqMetadata } from '@/lib/spaq-meta'
import { spaqBanner } from '@/lib/spaq-site'
import { spaqNews } from '@/lib/spaq'

export const metadata = spaqMetadata({
  title: '公司新闻',
  description: '厦门斯坦道科学仪器股份有限公司新闻资讯，了解公司动态、技术进展与行业活动。',
  path: '/news',
})

export default function NewsPage() {
  return (
    <>
      <PageBanner image={spaqBanner.news} alt="斯坦道公司新闻" crumbs={[{ label: '公司新闻' }]} />
      <div className="spq-page-content">
        <div className="spq-container">
          <h1 className="spq-sr-only">公司新闻</h1>
          <NewsArchive
            items={spaqNews.map(item => ({
              id: item.id,
              title: item.title,
              date: item.date,
              summary: item.summary,
              coverThumb: item.coverThumb,
            }))}
          />
        </div>
      </div>
    </>
  )
}
