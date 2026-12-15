import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { PageBanner } from '@/components/spaq/page-banner'
import { ProductGallery } from '@/components/spaq/product-gallery'
import { RichText } from '@/components/spaq/richtext'
import {
  spaqCategoryBySlug,
  spaqProductById,
  spaqProducts,
  spaqRelatedProducts,
} from '@/lib/spaq'
import { spaqMetadata } from '@/lib/spaq-meta'
import { spaqBanner } from '@/lib/spaq-site'

type ProductDetailProps = { params: Promise<{ id: string }> }

export function generateStaticParams() {
  return spaqProducts.map(product => ({ id: product.id }))
}

export async function generateMetadata({ params }: ProductDetailProps): Promise<Metadata> {
  const { id } = await params
  const product = spaqProductById.get(id)
  if (!product) return {}
  return spaqMetadata({
    title: product.title,
    description: product.summary,
    path: `/products/${product.id}`,
    image: product.cover,
  })
}

export default async function ProductDetailPage({ params }: ProductDetailProps) {
  const { id } = await params
  const product = spaqProductById.get(id)
  if (!product) notFound()

  const category = spaqCategoryBySlug.get(product.category)
  const images =
    product.gallery.length > 0
      ? product.gallery
      : [{ src: product.cover, thumb: product.coverThumb }]
  const related = spaqRelatedProducts(product, 3)

  return (
    <>
      <PageBanner
        image={spaqBanner.products}
        alt="斯坦道产品中心"
        crumbs={[
          { label: '产品中心', href: '/products' },
          { label: category?.label ?? product.categoryLabel, href: `/products/category/${product.category}` },
          { label: product.title },
        ]}
      />
      <div className="spq-page-content">
        <div className="spq-container">
          <div className="spq-product-detail">
            <ProductGallery images={images} title={product.title} />
            <div className="spq-product-info">
              <Link href={`/products/category/${product.category}`} className="spq-detail-category">
                {category?.label ?? product.categoryLabel}
              </Link>
              <h1>{product.title}</h1>
              <p className="spq-product-lead">{product.summary}</p>
              <div className="spq-product-actions">
                <Link href="/contact" className="spq-btn spq-btn--primary">
                  咨询产品
                </Link>
                <Link href="/solutions" className="spq-btn">
                  查看解决方案
                </Link>
              </div>
            </div>
          </div>

          <div className="spq-detail-body">
            <h2 className="spq-sr-only">产品详情</h2>
            {product.introHtml ? <RichText html={product.introHtml} className="spq-detail-intro" /> : null}
            <RichText html={product.contentHtml} />
          </div>

          {related.length > 0 ? (
            <section className="spq-related" aria-labelledby="related-products-title">
              <div className="spq-related-head">
                <h2 id="related-products-title">相关产品</h2>
                <Link href={`/products/category/${product.category}`} className="spq-text-link">
                  查看全部
                </Link>
              </div>
              <div className="spq-related-grid">
                {related.map(item => (
                  <Link key={item.id} href={`/products/${item.id}`} className="spq-product-card">
                    <div className="spq-product-card-image">
                      <img src={item.coverThumb} alt={item.title} loading="lazy" width={640} height={480} />
                    </div>
                    <h3>{item.title}</h3>
                    <span className="spq-card-more">查看产品</span>
                  </Link>
                ))}
              </div>
            </section>
          ) : null}
        </div>
      </div>
    </>
  )
}
