import Link from 'next/link'
import { Download } from 'lucide-react'
import materialsData from '@/data/spaq/materials.json'
import { PageBanner } from '@/components/spaq/page-banner'
import { spaqMetadata } from '@/lib/spaq-meta'
import { spaqBanner } from '@/lib/spaq-site'

interface MaterialDocument {
  slug: string
  title: string
  description: string
  file: string
  fileLabel: string
  size: string
  images: { src: string; thumb: string; label: string }[]
}

const documents = materialsData.documents as MaterialDocument[]

export const metadata = spaqMetadata({
  title: '资料下载',
  description: '斯坦道食品安全检测仪器、劣质油检测仪、海水营养盐自动分析仪等产品资料下载。',
  path: '/materials',
})

export default function MaterialsPage() {
  return (
    <>
      <PageBanner
        image={spaqBanner.about}
        alt="斯坦道资料下载"
        crumbs={[{ label: '资料下载' }]}
      />
      <div className="spq-page-content">
        <div className="spq-container">
          <h1 className="spq-sr-only">资料下载</h1>
          <p className="spq-materials-lead">
            以下资料来自公司产品文档，涵盖食品安全检测仪器、油类质量检测仪器和 iSEA 海水营养盐自动分析仪。点击可下载原始
            DOCX 文档，或查看产品图片。
          </p>
          {documents.map(document => (
            <article key={document.slug} id={document.slug} className="spq-doc-card">
              <div className="spq-doc-card-head">
                <div>
                  <p className="spq-doc-card-kicker">
                    产品资料 · {document.fileLabel} · {document.size}
                  </p>
                  <h2>{document.title}</h2>
                </div>
              </div>
              <p className="spq-doc-card-desc">{document.description}</p>
              <div className="spq-doc-card-actions">
                <a href={document.file} className="spq-btn spq-btn--primary" download>
                  <Download aria-hidden="true" size={16} />
                  下载资料
                </a>
                {document.slug === 'isea-nutrient-analyzer' ? (
                  <Link href="/products/422" className="spq-btn">
                    查看 iSEA 产品页
                  </Link>
                ) : null}
              </div>
              {document.images.length > 0 ? (
                <div className="spq-material-gallery">
                  {document.images.map(image => (
                    <figure key={image.src}>
                      <img src={image.thumb} alt={`${document.title} - ${image.label}`} loading="lazy" width={640} height={480} />
                      <figcaption>{image.label}</figcaption>
                    </figure>
                  ))}
                </div>
              ) : null}
              {document.slug === 'isea-nutrient-analyzer' ? (
                <p className="spq-material-note">
                  iSEA 资料包含 STD 900 五项营养盐参数、检测原理、应用场景、核心特点、适配标准与常见问题。完整内容已同步整合到
                  <Link href="/products/422"> iSEA 产品页</Link>。
                </p>
              ) : null}
            </article>
          ))}
          <p className="spq-material-note">
            如需更多产品彩页、技术参数或选型资料，请拨打全国热线{' '}
            <a href="tel:400-855-8955">400-855-8955</a> 与我们联系。
          </p>
        </div>
      </div>
    </>
  )
}
