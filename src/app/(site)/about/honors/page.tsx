import { AboutShell } from '@/components/spaq/about-shell'
import { PageBanner } from '@/components/spaq/page-banner'
import { spaqHonors } from '@/lib/spaq-content'
import { spaqMetadata } from '@/lib/spaq-meta'
import { spaqBanner } from '@/lib/spaq-site'

export const metadata = spaqMetadata({
  title: '荣誉资质',
  description: '斯坦道获得的国家级专精特新小巨人企业、国家科学技术进步奖、国家高新技术企业等荣誉与资质。',
  path: '/about/honors',
})

export default function HonorsPage() {
  return (
    <>
      <PageBanner
        image={spaqBanner.about}
        alt="斯坦道荣誉资质"
        crumbs={[{ label: '关于我们', href: '/about' }, { label: '荣誉资质' }]}
      />
      <div className="spq-page-content">
        <AboutShell active="/about/honors" title="荣誉资质">
          <div className="spq-honors-grid">
            {spaqHonors.map(item => (
              <figure key={item.title} className="spq-honor-card">
                <img src={item.image} alt={item.title} loading="lazy" width={400} height={300} />
                <figcaption>{item.title}</figcaption>
              </figure>
            ))}
          </div>
        </AboutShell>
      </div>
    </>
  )
}
