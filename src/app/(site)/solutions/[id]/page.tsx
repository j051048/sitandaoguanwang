import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { PageBanner } from '@/components/spaq/page-banner'
import { RichText } from '@/components/spaq/richtext'
import { spaqSolutionById, spaqSolutions } from '@/lib/spaq'
import { spaqMetadata } from '@/lib/spaq-meta'
import { spaqBanner } from '@/lib/spaq-site'

type SolutionDetailProps = { params: Promise<{ id: string }> }

export function generateStaticParams() {
  return spaqSolutions.map(solution => ({ id: solution.id }))
}

export async function generateMetadata({ params }: SolutionDetailProps): Promise<Metadata> {
  const { id } = await params
  const solution = spaqSolutionById.get(id)
  if (!solution) return {}
  return spaqMetadata({
    title: solution.title,
    description: solution.summary,
    path: `/solutions/${solution.id}`,
    image: solution.cover,
  })
}

export default async function SolutionDetailPage({ params }: SolutionDetailProps) {
  const { id } = await params
  const solution = spaqSolutionById.get(id)
  if (!solution) notFound()

  const related = spaqSolutions
    .filter(item => item.groupSlug === solution.groupSlug && item.id !== solution.id)
    .slice(0, 3)

  return (
    <>
      <PageBanner
        image={spaqBanner.solutions}
        alt="斯坦道解决方案"
        crumbs={[
          { label: '解决方案', href: '/solutions' },
          { label: solution.group },
          { label: solution.title },
        ]}
      />
      <article className="spq-article-detail">
        <div className="spq-container">
          <header className="spq-article-head">
            <div className="spq-article-meta">
              <Link href="/solutions">解决方案</Link>
              <span>{solution.group}</span>
            </div>
            <h1>{solution.title}</h1>
            {solution.summary ? <p className="spq-article-lead">{solution.summary}</p> : null}
          </header>
          <div className="spq-article-content">
            <RichText html={solution.contentHtml} />
          </div>
          <div className="spq-about-links spq-about-links--center">
            <Link href="/contact" className="spq-btn spq-btn--primary">
              咨询解决方案
            </Link>
            <Link href="/solutions" className="spq-btn">
              返回解决方案
            </Link>
          </div>

          {related.length > 0 ? (
            <section className="spq-related" aria-labelledby="related-solutions-title">
              <div className="spq-related-head">
                <h2 id="related-solutions-title">相关解决方案</h2>
                <Link href="/solutions" className="spq-text-link">
                  查看全部
                </Link>
              </div>
              <div className="spq-solution-grid">
                {related.map(item => (
                  <Link key={item.id} href={`/solutions/${item.id}`} className="spq-solution-card">
                    <img src={item.coverThumb} alt={item.title} loading="lazy" width={720} height={450} />
                    <span className="spq-solution-card-title">{item.title}</span>
                  </Link>
                ))}
              </div>
            </section>
          ) : null}
        </div>
      </article>
    </>
  )
}
