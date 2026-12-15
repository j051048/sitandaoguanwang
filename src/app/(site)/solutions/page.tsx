import Link from 'next/link'
import { Droplets, Fish, Layers, ShieldCheck, UtensilsCrossed, Waves } from 'lucide-react'
import { PageBanner } from '@/components/spaq/page-banner'
import { spaqMetadata } from '@/lib/spaq-meta'
import { spaqBanner } from '@/lib/spaq-site'
import { spaqGroupedSolutions } from '@/lib/spaq'

export const metadata = spaqMetadata({
  title: '解决方案',
  description:
    '斯坦道面向海洋监测与观测、海水养殖监测、地表水监测、地下水水质安全监控、餐饮智慧管理与食品安全智能管理提供整体解决方案。',
  path: '/solutions',
})

function GroupIcon({ slug }: { slug: string }) {
  if (slug === 'ocean') return <Waves aria-hidden="true" size={22} />
  if (slug === 'aquaculture') return <Fish aria-hidden="true" size={22} />
  if (slug === 'surface-water') return <Droplets aria-hidden="true" size={22} />
  if (slug === 'groundwater') return <Layers aria-hidden="true" size={22} />
  if (slug === 'catering') return <UtensilsCrossed aria-hidden="true" size={22} />
  return <ShieldCheck aria-hidden="true" size={22} />
}

export default function SolutionsPage() {
  return (
    <>
      <PageBanner image={spaqBanner.solutions} alt="斯坦道解决方案" crumbs={[{ label: '解决方案' }]} />
      <div className="spq-page-content">
        <div className="spq-container">
          <h1 className="spq-sr-only">解决方案</h1>
          {spaqGroupedSolutions.map(group => (
            <section key={group.slug} className="spq-solution-group" aria-labelledby={`solution-group-${group.slug}`}>
              <div className="spq-solution-group-head">
                <GroupIcon slug={group.slug} />
                <h2 id={`solution-group-${group.slug}`}>{group.label}</h2>
              </div>
              <div className="spq-solution-grid">
                {group.items.map(item => (
                  <Link key={item.id} href={`/solutions/${item.id}`} className="spq-solution-card">
                    <img src={item.coverThumb} alt={item.title} loading="lazy" width={720} height={450} />
                    <span className="spq-solution-card-title">{item.title}</span>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </>
  )
}
