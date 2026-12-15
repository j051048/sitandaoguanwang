import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { PageBanner } from '@/components/spaq/page-banner'
import { RichText } from '@/components/spaq/richtext'
import { spaqCaseById, spaqCases } from '@/lib/spaq'
import { spaqMetadata } from '@/lib/spaq-meta'
import { spaqBanner } from '@/lib/spaq-site'

type CaseDetailProps = { params: Promise<{ id: string }> }

export function generateStaticParams() {
  return spaqCases.map(item => ({ id: item.id }))
}

export async function generateMetadata({ params }: CaseDetailProps): Promise<Metadata> {
  const { id } = await params
  const item = spaqCaseById.get(id)
  if (!item) return {}
  return spaqMetadata({
    title: item.title,
    description: item.summary,
    path: `/cases/${item.id}`,
    image: item.cover,
  })
}

export default async function CaseDetailPage({ params }: CaseDetailProps) {
  const { id } = await params
  const item = spaqCaseById.get(id)
  if (!item) notFound()

  return (
    <>
      <PageBanner
        image={spaqBanner.cases}
        alt="斯坦道典型案例"
        crumbs={[
          { label: '典型案例', href: '/cases' },
          { label: item.group, href: `/cases?group=${item.groupSlug}` },
          { label: item.title },
        ]}
      />
      <article className="spq-article-detail">
        <div className="spq-container">
          <header className="spq-article-head">
            <div className="spq-article-meta">
              <span>{item.group}</span>
              <time dateTime={item.date}>{item.date}</time>
            </div>
            <h1>{item.title}</h1>
            {item.summary ? <p className="spq-article-lead">{item.summary}</p> : null}
          </header>
          <div className="spq-article-content">
            <RichText html={item.contentHtml} />
          </div>

          {item.gallery.length > 0 ? (
            <section className="spq-related" aria-labelledby="case-gallery-title">
              <div className="spq-related-head">
                <h2 id="case-gallery-title">项目图片</h2>
              </div>
              <div className="spq-gallery-grid">
                {item.gallery.map(image => (
                  <img key={image.src} src={image.src} alt={item.title} loading="lazy" width={720} height={480} />
                ))}
              </div>
            </section>
          ) : null}
        </div>
      </article>
    </>
  )
}
