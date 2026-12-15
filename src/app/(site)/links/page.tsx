import Link from 'next/link'
import { PageBanner } from '@/components/spaq/page-banner'
import { spaqFriendlyLinks } from '@/lib/spaq-content'
import { spaqMetadata } from '@/lib/spaq-meta'
import { spaqBanner } from '@/lib/spaq-site'

export const metadata = spaqMetadata({
  title: '友情连接',
  description: '厦门斯坦道科学仪器股份有限公司相关产品、解决方案与项目链接。',
  path: '/links',
})

export default function LinksPage() {
  return (
    <>
      <PageBanner image={spaqBanner.legal} alt="友情连接" crumbs={[{ label: '友情连接' }]} />
      <div className="spq-page-content">
        <div className="spq-container">
          <article className="spq-prose">
            <h1>友情连接</h1>
            <p>以下是斯坦道相关产品与项目关键词，点击可在站内搜索查看对应内容。</p>
            <div className="spq-link-cloud">
              {spaqFriendlyLinks.map(title => (
                <Link key={title} href={`/search?q=${encodeURIComponent(title)}`}>
                  {title}
                </Link>
              ))}
            </div>
          </article>
        </div>
      </div>
    </>
  )
}
