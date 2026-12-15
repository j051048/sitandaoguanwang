import { HomeCaseShowcase } from '@/components/spaq/home-case-showcase'
import { HomeHero } from '@/components/spaq/home-hero'
import { HomeNews } from '@/components/spaq/home-news'
import { HomeProductShowcase } from '@/components/spaq/home-product-showcase'
import { SectionHeading } from '@/components/spaq/section-heading'
import { spaqMetadata } from '@/lib/spaq-meta'
import { spaqHomeNewsFeatureIds, spaqMeta } from '@/lib/spaq-site'
import {
  spaqCaseGroups,
  spaqCases,
  spaqCategories,
  spaqCategoryProducts,
  spaqHomeBanners,
  spaqNews,
} from '@/lib/spaq'

export const metadata = spaqMetadata({
  title: spaqMeta.title,
  path: '/',
  absoluteTitle: true,
})

export default function HomePage() {
  const productCategories = spaqCategories.map(category => {
    const items = spaqCategoryProducts(category.slug)
    return {
      slug: category.slug,
      label: category.label,
      count: items.length,
      products: items.slice(0, 4).map(product => ({
        id: product.id,
        title: product.title,
        coverThumb: product.coverThumb,
      })),
    }
  })

  const caseGroups = spaqCaseGroups
    .map(group => ({
      slug: group.slug,
      label: group.label,
      items: spaqCases
        .filter(item => item.groupSlug === group.slug)
        .slice(0, 3)
        .map(item => ({
          id: item.id,
          title: item.title,
          coverThumb: item.coverThumb,
          date: item.date,
          summary: item.summary,
        })),
    }))
    .filter(group => group.items.length > 0)

  const newsItems = spaqNews.slice(0, 8).map(item => ({
    id: item.id,
    title: item.title,
    date: item.date,
    cover: item.cover,
    coverThumb: item.coverThumb,
    summary: item.summary,
  }))
  const newsFeatures = spaqHomeNewsFeatureIds
    .map(id => spaqNews.find(item => item.id === id))
    .filter((item): item is (typeof spaqNews)[number] => Boolean(item))
    .map(item => ({
      id: item.id,
      title: item.title,
      date: item.date,
      cover: item.cover,
      coverThumb: item.coverThumb,
      summary: item.summary,
    }))

  return (
    <>
      <h1 className="spq-sr-only">厦门斯坦道科学仪器股份有限公司</h1>
      <HomeHero banners={spaqHomeBanners} />

      <section className="spq-home-section spq-home-products" aria-labelledby="home-products-title">
        <div className="spq-container">
          <SectionHeading eyebrow="PRODUCT CENTER" title="产品中心" id="home-products-title" />
          <HomeProductShowcase categories={productCategories} />
        </div>
      </section>

      <section className="spq-home-section spq-home-cases" aria-label="典型案例">
        <div className="spq-container">
          <HomeCaseShowcase groups={caseGroups} />
        </div>
      </section>

      <section className="spq-home-section spq-home-news-section" aria-labelledby="home-news-title">
        <div className="spq-container">
          <SectionHeading eyebrow="NEWS INFORMATION" title="新闻资讯" id="home-news-title" />
          <HomeNews items={newsItems} features={newsFeatures} />
        </div>
      </section>
    </>
  )
}
