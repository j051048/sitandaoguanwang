import { PageBanner } from '@/components/spaq/page-banner'
import { spaqLegalParagraphs } from '@/lib/spaq-content'
import { spaqMetadata } from '@/lib/spaq-meta'
import { spaqBanner } from '@/lib/spaq-site'

export const metadata = spaqMetadata({
  title: '法律声明',
  description: '厦门斯坦道科学仪器股份有限公司网站法律声明。',
  path: '/legal',
})

export default function LegalPage() {
  return (
    <>
      <PageBanner image={spaqBanner.legal} alt="法律声明" crumbs={[{ label: '法律声明' }]} />
      <div className="spq-page-content">
        <div className="spq-container">
          <article className="spq-prose">
            <h1>法律声明</h1>
            {spaqLegalParagraphs.map(paragraph => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </article>
        </div>
      </div>
    </>
  )
}
