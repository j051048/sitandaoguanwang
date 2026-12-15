import { PageBanner } from '@/components/spaq/page-banner'
import { CategoryTabs } from '@/components/spaq/category-tabs'
import { ProductBrowser } from '@/components/spaq/product-browser'
import { spaqMetadata } from '@/lib/spaq-meta'
import { spaqBanner } from '@/lib/spaq-site'
import { spaqCategories, spaqCategoryProducts } from '@/lib/spaq'

export const metadata = spaqMetadata({
  title: '产品中心',
  description:
    '厦门斯坦道科学仪器产品中心，涵盖走航海洋生态监测仪、原位海洋监测装备、海水养殖监测仪器、入海口在线监测仪和食品安全检测仪器。',
  path: '/products',
})

export default function ProductsPage() {
  const defaultCategory = spaqCategories[0]
  const products = spaqCategoryProducts(defaultCategory.slug)

  return (
    <>
      <PageBanner image={spaqBanner.products} alt="斯坦道产品中心" crumbs={[{ label: '产品中心' }]} />
      <div className="spq-page-content">
        <div className="spq-container">
          <h1 className="spq-sr-only">产品中心</h1>
          <CategoryTabs active={defaultCategory.slug} />
          <ProductBrowser
            products={products.map(product => ({
              id: product.id,
              title: product.title,
              summary: product.summary,
              coverThumb: product.coverThumb,
            }))}
          />
        </div>
      </div>
    </>
  )
}
