import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { PageBanner } from '@/components/spaq/page-banner'
import { RichText } from '@/components/spaq/richtext'
import { spaqNews, spaqNewsById } from '@/lib/spaq'
import { spaqMetadata } from '@/lib/spaq-meta'
import { spaqBanner } from '@/lib/spaq-site'

type NewsDetailProps = { params: Promise<{ id: string }> }

export function generateStaticParams() {
  return spaqNews.map(item => ({ id: item.id }))
}

export async function generateMetadata({ params }: NewsDetailProps): Promise<Metadata> {
  const { id } = await params
  const item = spaqNewsById.get(id)
  if (!item) return {}
  return spaqMetadata({
    title: item.title,
    description: item.summary,
    path: `/news/${item.id}`,
    image: item.cover,
  })
}

export default async function NewsDetailPage({ params }: NewsDetailProps) {
  const { id } = await params
  const item = spaqNewsById.get(id)
  if (!item) notFound()

  return (
    <>
      <PageBanner
        image={spaqBanner.news}
        alt="斯坦道公司新闻"
        crumbs={[{ label: '公司新闻', href: '/news' }, { label: item.title }]}
      />
      <article className="spq-article-detail">
        <div className="spq-container">
          <header className="spq-article-head">
            <div className="spq-article-meta">
              <Link href="/news">公司新闻</Link>
              <time dateTime={item.date}>{item.date}</time>
            </div>
            <h1>{item.title}</h1>
          </header>
          <div className="spq-article-content">
            <RichText html={item.contentHtml} />
          </div>
          <div className="spq-about-links spq-about-links--center">
            <Link href="/news" className="spq-btn">
              返回新闻列表
            </Link>
          </div>
        </div>
      </article>
    </>
  )
}
