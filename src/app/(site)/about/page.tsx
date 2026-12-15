import { AboutShell } from '@/components/spaq/about-shell'
import { PageBanner } from '@/components/spaq/page-banner'
import { spaqProfile } from '@/lib/spaq-content'
import { spaqMetadata } from '@/lib/spaq-meta'
import { spaqBanner } from '@/lib/spaq-site'

export const metadata = spaqMetadata({
  title: '公司简介',
  description: '厦门斯坦道科学仪器股份有限公司成立于2002年，致力于海洋生态监测与食品安全检测技术的创新与产业化。',
  path: '/about',
})

export default function AboutPage() {
  return (
    <>
      <PageBanner
        image={spaqBanner.about}
        alt="厦门斯坦道科学仪器股份有限公司"
        crumbs={[{ label: '关于我们', href: '/about' }, { label: '公司简介' }]}
      />
      <div className="spq-page-content">
        <AboutShell active="/about" title="公司简介">
          <div className="spq-prose">
            {spaqProfile.paragraphs.map(paragraph => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </AboutShell>
      </div>
    </>
  )
}
