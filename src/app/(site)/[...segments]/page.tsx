import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { getDetail, getCatalogSummary, imageOf, productImageOf } from '@/lib/catalog'
import { categories } from '@/lib/constants'
import { dict, localeHref, splitLocale, type Locale } from '@/lib/i18n'
import { localizeArticle, localizeCase, localizeProduct, localizeSolution } from '@/lib/content-i18n'
import { productMetaEn } from '@/data/content-en/product-meta'
import { seoOf } from '@/lib/seo-fields'
import { pageMetadata } from '@/lib/metadata'
import { ProductsPage, ProductPage, ComparePage, type Query } from '@/components/pages/catalog-pages'
import { SolutionsPage, SolutionPage, StoriesPage, StoryPage, SearchPage } from '@/components/pages/content-pages'
import { AboutPage, QualificationsPage, ResearchPage, SupportPage, ContactPage, PrivacyPage } from '@/components/pages/company-pages'

type Props = { params: Promise<{ segments: string[] }>; searchParams: Promise<Query> }
const indexTitles: Record<string, [string, string]> = {
  products: ['产品中心', '海洋生态监测、水质在线监测与食品安全检测仪器。'], solutions: ['解决方案', '海洋监测与观测、海水养殖监测、地表水监测、地下水水质安全监控、餐饮智慧管理与食品安全智能管理。'],
  cases: ['应用案例', '斯坦道科技公开应用案例。'], insights: ['新闻洞察', '斯坦道公司动态、产品应用与行业资讯。'],
  qualifications: ['资质与合作', '公司公开资质、荣誉与合作伙伴。'],
  about: ['关于我们', '厦门斯坦道科学仪器股份有限公司，海洋生态监测与食品安全检测解决方案提供商。'], research: ['技术与研发', '原位监测传感器、营养盐分析仪、走航分析仪器与生态监测浮标等核心技术。'],
  support: ['服务与资料', '服务网点、技术支持与产品资料下载。'], contact: ['联系我们', '联系斯坦道，交流监测与检测需求、方案与技术服务。'], privacy: ['隐私声明', '了解咨询信息的收集、使用与个人信息请求方式。'], search: ['站内搜索', '搜索产品、解决方案、案例与新闻。'], compare: ['产品比较', '对照产品公开信息，确认适用配置。'],
}
/** 英文栏目页标题；详情页沿用资料原文，避免机器翻译失真。 */
const indexTitlesEn: typeof indexTitles = {
  products: ['Products', 'Marine ecological monitoring, water-quality monitoring and food-safety testing instruments.'],
  solutions: ['Solutions', 'Marine monitoring and observation, aquaculture monitoring, surface-water and groundwater monitoring, catering intelligence and food-safety management.'],
  cases: ['Case studies', 'Published applications of Standards solutions.'],
  insights: ['News', 'Company news, product applications and industry updates from Standards.'],
  qualifications: ['Qualifications & partnerships', 'Published qualifications, honours and partner institutions.'],
  about: ['About us', 'Xiamen Standards Scientific Instruments Co., Ltd. — marine ecological monitoring and food-safety testing solutions.'],
  research: ['Research & engineering', 'In-situ monitoring sensors, nutrient analysers, underway analysers and ecological monitoring buoys.'],
  support: ['Services & documents', 'Service network, technical support and product documents.'],
  contact: ['Contact us', 'Talk to Standards about monitoring requirements, solutions or technical service.'],
  privacy: ['Privacy notice', 'How enquiry information is collected, used, and how to make a personal-information request.'],
  search: ['Site search', 'Search products, solutions, case studies and news.'],
  compare: ['Product comparison', 'Compare published product information and confirm a suitable configuration.'],
}

async function resolve(segments: string[]) {
  const [section, slug, third] = segments
  if (section === 'about' && slug === 'qualifications' && segments.length === 2) return { type: 'index' as const, section: 'qualifications' }
  if (segments.length === 1 && indexTitles[section]) return { type: 'index' as const, section }
  if (section === 'products' && slug === 'category' && segments.length === 3) { const category = categories.find(c => c.slug === third); if (category) return { type: 'category' as const, category } }
  if (segments.length !== 2) return null
  if (section === 'products') { const doc = await getDetail('products',slug); if (doc) return { type: 'product' as const, doc } }
  if (section === 'solutions') { const doc = await getDetail('solutions',slug); if (doc) return { type: 'solution' as const, doc } }
  if (section === 'cases') { const doc = await getDetail('cases',slug); if (doc) return { type: 'case' as const, doc } }
  if (section === 'insights') { const doc = await getDetail('articles',slug); if (doc) return { type: 'article' as const, doc } }
  return null
}

const indexSegments = [
  ['products'], ['solutions'], ['cases'], ['insights'],
  ['about'], ['research'], ['support'], ['contact'], ['privacy'], ['search'], ['compare'],
]

export async function generateStaticParams() {
  const catalog = await getCatalogSummary()
  const paths = [
    ...indexSegments,
    ['about', 'qualifications'],
    ...categories.map(c => ['products', 'category', c.slug]),
    ...catalog.products.map(p => ['products', p.slug]),
    ...catalog.solutions.map(s => ['solutions', s.slug]),
    ...catalog.cases.map(c => ['cases', c.slug]),
    ...catalog.articles.map(a => ['insights', a.slug]),
  ].map(segments => ({ segments }))
  // English routes reuse these paths from their own root layout.
  return paths
}

export async function generateMetadata({ params }: Props) {
  const { segments } = await params
  const { locale, rest } = splitLocale(segments)
  const result = await resolve(rest)
  if (!result) return { title: locale === 'en' ? 'Page not found' : '页面未找到', robots: { index: false } }
  const pathname = '/' + segments.join('/')
  // 站内搜索与产品比较属于工具页，中英文均不收录；其余页面正常收录。
  const robots = result.type === 'index' && ['search', 'compare'].includes(result.section) ? { robots: { index: false, follow: true } } : {}
  const languages = { zh: localeHref(pathname, 'zh'), en: localeHref(pathname, 'en') }
  if (result.type === 'index') {
    const [title, desc] = (locale === 'en' ? indexTitlesEn : indexTitles)[result.section]
    return { ...pageMetadata(title, desc, pathname, undefined, locale, languages), ...robots }
  }
  if (result.type === 'category') {
    return { ...pageMetadata(locale === 'en' ? result.category.nameEn : result.category.name, locale === 'en' ? result.category.descriptionEn : result.category.description, pathname, undefined, locale, languages), ...robots }
  }
  // 详情页的 <title>/描述同样取英文内容，避免浏览器标签与搜索结果出现中文
  const doc = result.type === 'product' ? localizeProduct(result.doc, locale)
    : result.type === 'solution' ? localizeSolution(result.doc, locale)
      : result.type === 'case' ? localizeCase(result.doc, locale)
        : localizeArticle(result.doc, locale)
  const description = result.type === 'product' && locale === 'en' ? productMetaEn[result.doc.slug] || doc.description : doc.description
  const cover = result.type === 'product' ? productImageOf(result.doc) || undefined : imageOf(doc)
  const seo = seoOf(doc as Parameters<typeof seoOf>[0], locale)
  return { ...pageMetadata(seo.title ?? doc.title, seo.description ?? description, pathname, cover, locale, languages), ...robots }
}

// searchParams 属于运行时数据。把它留在 Suspense 边界内，页面其余部分才能作为静态外壳预渲染。
async function SearchParamsRoute({ query, render }: { query: Promise<Query>; render: (value: Query) => React.ReactNode }) {
  return render(await query)
}

function QueryFallback({ locale }: { locale: Locale }) {
  return <section className="section"><div className="container"><p className="lead">{dict(locale).loading}</p></div></section>
}

function withQuery(render: (value: Query) => React.ReactNode, query: Promise<Query>, locale: Locale) {
  return <Suspense fallback={<QueryFallback locale={locale} />}><SearchParamsRoute query={query} render={render} /></Suspense>
}

type Route = NonNullable<Awaited<ReturnType<typeof resolve>>>

function renderRoute(route: Route, locale: Locale, searchParams: Promise<Query>) {
  if (route.type === 'product') return <ProductPage product={route.doc} locale={locale} />
  if (route.type === 'solution') return <SolutionPage solution={route.doc} locale={locale} />
  if (route.type === 'case') return <StoryPage type="cases" doc={route.doc} locale={locale} />
  if (route.type === 'article') return <StoryPage type="insights" doc={route.doc} locale={locale} />
  if (route.type === 'category') return <ProductsPage category={route.category.slug} query={searchParams} locale={locale} />
  switch (route.section) {
    case 'products': return <ProductsPage query={searchParams} locale={locale} />
    case 'solutions': return <SolutionsPage locale={locale} />
    case 'cases': return withQuery(query => <StoriesPage type="cases" query={query} locale={locale} />, searchParams, locale)
    case 'insights': return withQuery(query => <StoriesPage type="insights" query={query} locale={locale} />, searchParams, locale)
    case 'about': return <AboutPage locale={locale} />
    case 'qualifications': return <QualificationsPage locale={locale} />
    case 'research': return <ResearchPage locale={locale} />
    case 'support': return withQuery(query => <SupportPage query={query} locale={locale} />, searchParams, locale)
    case 'contact': return <ContactPage query={searchParams} locale={locale} />
    case 'privacy': return <PrivacyPage locale={locale} />
    case 'search': return withQuery(query => <SearchPage query={query} locale={locale} />, searchParams, locale)
    case 'compare': return withQuery(query => <ComparePage query={query} locale={locale} />, searchParams, locale)
    default: notFound()
  }
}

export default async function Page({ params, searchParams }: Props) {
  const { locale, rest } = splitLocale((await params).segments)
  const route = await resolve(rest)
  if (!route) notFound()
  const content = renderRoute(route, locale, searchParams)
  if (locale === 'zh' || rest.length === 0) return content
  return <div lang="en">{content}</div>
}
