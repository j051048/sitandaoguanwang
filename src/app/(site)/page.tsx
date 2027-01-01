import '@/components/home-sd.css'
import { HomeSd, type HomeSdCatalog, type HomeSdCatalogItem } from '@/components/home-sd'
import { getCatalog, getSettings } from '@/lib/catalog'
import { pageMetadata } from '@/lib/metadata'
import { getHomePageContent } from '@/lib/page-content'
import { inquiryConfigured } from '@/lib/inquiry-config'

export async function generateMetadata() {
  const home = await getHomePageContent()
  return {
    ...pageMetadata(home.seoTitle, home.seoDescription, '/', '/spaq/brand/og-default.jpg', 'zh', { zh: '/', en: '/en' }),
    title: { absolute: home.seoTitle },
  }
}

function slimEntry(item: object): HomeSdCatalogItem {
  const record = item as unknown as Record<string, unknown>
  const text = (key: string) => (typeof record[key] === 'string' ? (record[key] as string) : null)
  return {
    slug: String(record.slug ?? ''),
    title: String(record.title ?? ''),
    date: text('date'),
    publishedDate: text('publishedDate'),
    category: text('category'),
    groupSlug: text('groupSlug'),
  }
}

function slimList(items: object[]) {
  return items.map(slimEntry)
}

export default async function Home() {
  const [catalog, settings] = await Promise.all([getCatalog(), getSettings()])
  const homeCatalog: HomeSdCatalog = {
    products: slimList(catalog.products),
    solutions: slimList(catalog.solutions),
    cases: slimList(catalog.cases),
    articles: slimList(catalog.articles),
  }

  return (
    <HomeSd
      phone={settings.phone}
      salesPhone={settings.salesPhone}
      email={settings.email}
      available={inquiryConfigured()}
      catalog={homeCatalog}
    />
  )
}
