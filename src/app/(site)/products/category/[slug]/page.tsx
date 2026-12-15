import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { CategoryTabs } from '@/components/spaq/category-tabs'
import { PageBanner } from '@/components/spaq/page-banner'
import { ProductBrowser } from '@/components/spaq/product-browser'
import { spaqCategoryBySlug, spaqCategories, spaqCategoryProducts } from '@/lib/spaq'
import { spaqMetadata } from '@/lib/spaq-meta'
import { spaqBanner } from '@/lib/spaq-site'

type CategoryPageProps = { params: Promise<{ slug: string }> }

export function generateStaticParams() {
  return spaqCategories.map(category => ({ slug: category.slug }))
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params
  const category = spaqCategoryBySlug.get(slug)
  if (!category) return {}
  return spaqMetadata({
    title: category.label,
    description: `厦门斯坦道科学仪器${category.label}产品。`,
    path: `/products/category/${category.slug}`,
  })
}

export default async function ProductCategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params
  const category = spaqCategoryBySlug.get(slug)
  if (!category) notFound()

  const products = spaqCategoryProducts(category.slug)

  return (
    <>
      <PageBanner
        image={spaqBanner.products}
        alt={`斯坦道${category.label}`}
        crumbs={[{ label: '产品中心', href: '/products' }, { label: category.label }]}
      />
      <div className="spq-page-content">
        <div className="spq-container">
          <h1 className="spq-sr-only">{category.label}</h1>
          <CategoryTabs active={category.slug} />
          <ProductBrowser
            products={products.map(product => ({
              id: product.id,
              title: product.title,
              summary: product.summary,
              coverThumb: product.coverThumb,
            }))}
            subcategories={category.subcategories}
          />
        </div>
      </div>
    </>
  )
}
