import { PageBanner } from '@/components/spaq/page-banner'
import { spaqPrivacyParagraphs } from '@/lib/spaq-content'
import { spaqMetadata } from '@/lib/spaq-meta'
import { spaqBanner } from '@/lib/spaq-site'

export const metadata = spaqMetadata({
  title: '隐私声明',
  description: '厦门斯坦道科学仪器股份有限公司网站隐私声明，说明咨询表单信息的收集与使用规则。',
  path: '/privacy',
})

export default function PrivacyPage() {
  return (
    <>
      <PageBanner image={spaqBanner.legal} alt="隐私声明" crumbs={[{ label: '隐私声明' }]} />
      <div className="spq-page-content">
        <div className="spq-container">
          <article className="spq-prose">
            <h1>隐私声明</h1>
            {spaqPrivacyParagraphs.map(paragraph => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </article>
        </div>
      </div>
    </>
  )
}
