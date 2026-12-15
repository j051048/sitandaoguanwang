import { AboutShell } from '@/components/spaq/about-shell'
import { PageBanner } from '@/components/spaq/page-banner'
import { spaqBrand, spaqBanner } from '@/lib/spaq-site'
import { spaqServices } from '@/lib/spaq-content'
import { spaqMetadata } from '@/lib/spaq-meta'

export const metadata = spaqMetadata({
  title: '服务与技术',
  description: '斯坦道全国统一服务热线 400-855-8955，20 余个服务网点、备品备件库、安装调试、培训与售后技术支持。',
  path: '/about/services',
})

export default function ServicesPage() {
  return (
    <>
      <PageBanner
        image={spaqBanner.about}
        alt="斯坦道服务与技术"
        crumbs={[{ label: '关于我们', href: '/about' }, { label: '服务与技术' }]}
      />
      <div className="spq-page-content">
        <AboutShell active="/about/services" title="服务与技术">
          <div className="spq-service-copy">
            {spaqServices.paragraphs.map(paragraph => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <figure className="spq-service-flow">
            <img src={spaqServices.flowImage} alt="斯坦道售后服务流程" loading="lazy" width={1919} height={738} />
          </figure>
          <div className="spq-service-callout">
            <p>全国统一服务热线，按 2 号键进入售后专线，按 4 号键进入投诉建议专线。</p>
            <a href={`tel:${spaqBrand.hotline}`}>{spaqBrand.hotline}</a>
          </div>
        </AboutShell>
      </div>
    </>
  )
}
