import Link from 'next/link'
import Image from 'next/image'
import { ArrowUpRight, Search } from 'lucide-react'
import { getCatalog, imageOf } from '@/lib/catalog'
import { dict, localeHref, type Locale } from '@/lib/i18n'
import { localizeArticle, localizeCase, localizeProduct, localizeSolution } from '@/lib/content-i18n'
import { Breadcrumbs, Empty, PageHeading, ProductCard, SectionHeading, SolutionIcon, StoryCard } from '../site'
import { Button } from '../ui/button'
import type { Article, Case, Solution } from '@/payload-types'
import { value, type Query } from './catalog-pages'
import { bilingualSearchText, hasChineseCopy, matchesSearch } from '@/lib/bilingual-search'
import { JsonLd } from '../json-ld'
import { SolutionCinemaCarousel, type SolutionCinemaSlide } from '../solution-cinema-carousel'
import { articleJsonLd, solutionJsonLd } from '@/lib/structured-data'
import { siteURL } from '@/lib/constants'
import { sitandaoCaseGroups, sitandaoSolutionGroups } from '@/lib/sitandao'
import type { SitandaoArticle, SitandaoCase, SitandaoSolution } from '@/lib/sitandao'
import { RichContent, uniqueGalleryImages } from '../rich-content'
import { CatalogTabs } from '../catalog-tabs'
import { englishGroupLabel } from '@/lib/english-ui'

const groupIcons: Record<string, string> = {
  ocean: 'Activity',
  catering: 'UtensilsCrossed',
  'food-safety': 'ShieldCheck',
}

function relationIds(relations?: (number | { id: number })[] | null) {
  return (relations || []).map(relation => typeof relation === 'number' ? relation : relation.id)
}

export async function SolutionsPage({ locale = 'zh' }: { locale?: Locale }) {
  const t = dict(locale)
  const catalog = await getCatalog()
  const solutions = catalog.solutions.map(item => localizeSolution(item, locale) as unknown as SitandaoSolution)
  const products = catalog.products.map(item => localizeProduct(item, locale))
  const groups = sitandaoSolutionGroups
    .map(group => ({
      ...group,
      title: locale === 'en' ? englishGroupLabel(group.slug, group.title) : group.title,
      items: solutions.filter(solution => solution.groupSlug === group.slug),
    }))
    .filter(group => group.items.length > 0)
  const slides: SolutionCinemaSlide[] = solutions.slice(0, 5).map(solution => {
    const related = products.filter(product => relationIds(product.solutions).includes(solution.id)).slice(0, 3)
    const href = localeHref(`/solutions/${solution.slug}`, locale)
    return {
      id: `solution-${solution.id}`,
      eyebrow: `${locale === 'en' ? 'Solution' : '解决方案'} · ${solution.group}`,
      title: solution.title,
      description: solution.description,
      image: imageOf(solution),
      imageAlt: solution.coverAlt || solution.title,
      primary: { label: locale === 'en' ? 'View solution' : '查看解决方案', href },
      secondary: { label: locale === 'en' ? 'Consult this solution' : '咨询该方案', href: `${localeHref('/contact', locale)}?subject=${encodeURIComponent(solution.title)}#inquiry-form` },
      flows: related.map(product => ({ label: product.title, href: localeHref(`/products/${product.slug}`, locale) })),
    }
  })

  return <><PageHeading locale={locale} title={t.solutionsTitle} description={t.solutionsDescription} />
    <CatalogTabs active="solutions" locale={locale} />
    <section className="section"><div className="container">
      {slides.length > 0 && <SolutionCinemaCarousel
        slides={slides}
        regionLabel={locale === 'en' ? 'Featured solutions' : '解决方案推荐'}
        previousLabel={locale === 'en' ? 'Previous slide' : '上一条解决方案'}
        nextLabel={locale === 'en' ? 'Next slide' : '下一条解决方案'}
      />}
      {groups.map(group => <section key={group.slug} id={group.slug} className="solution-group">
        <h2>{group.title}</h2>
        <div className="industry-grid">
          {group.items.map(solution => <Link className="industry-item" key={solution.id} href={localeHref(`/solutions/${solution.slug}`, locale)}>
            <SolutionIcon name={groupIcons[group.slug]} />
            <h3>{solution.title}</h3>
            <p>{solution.description}</p>
            <ArrowUpRight className="industry-arrow" size={19} />
          </Link>)}
        </div>
      </section>)}
      <div className="solution-service-links">
        <Link href={localeHref('/products', locale)}>{t.solutionEquipment} <ArrowUpRight size={17} /></Link>
        <Link href={localeHref('/support', locale)}>{locale === 'en' ? 'Service network' : '服务与技术'} <ArrowUpRight size={17} /></Link>
        <Link href={localeHref('/contact', locale)}>{t.solutionConsult} <ArrowUpRight size={17} /></Link>
      </div>
    </div></section></>
}

export async function SolutionPage({ solution: raw, locale = 'zh' }: { solution: Solution; locale?: Locale }) {
  const t = dict(locale)
  const catalog = await getCatalog()
  const s = localizeSolution(raw, locale) as unknown as SitandaoSolution
  const products = catalog.products.map(item => localizeProduct(item, locale))
  const cases = catalog.cases.map(item => localizeCase(item, locale)) as unknown as SitandaoCase[]
  const related = products.filter(product => relationIds(product.solutions).includes(s.id))
  const stories = cases.filter(item => relationIds(item.solutions).includes(s.id))
  const gallery = uniqueGalleryImages(s.gallery, s.contentHtml)

  return <><JsonLd data={solutionJsonLd(s, siteURL(), localeHref(`/solutions/${s.slug}`, locale))} /><div className="solution-simple">
    <section className="container"><Breadcrumbs locale={locale} items={[{ label: t.solutionsTitle, href: localeHref('/solutions', locale) }, { label: s.title }]} />
      <CatalogTabs active="solutions" locale={locale} inline />
      <div className="solution-detail-hero">
        <div>
          <p className="eyebrow">{s.group}</p>
          <h1>{s.title}</h1>
          {locale === 'en' && hasChineseCopy(s) && <p className="translation-note">{t.localeNotice}</p>}
          <p className="lead">{s.description}</p>
          <p className="source-note">{locale === 'en' ? 'A solution from the official product portfolio.' : '斯坦道官网公开解决方案资料。'}</p>
          <Button asChild><Link href={`${localeHref('/contact', locale)}?subject=${encodeURIComponent(s.title)}#inquiry-form`}>{t.solutionConsult} <ArrowUpRight size={17} /></Link></Button>
          {related.length > 0 && <p className="source-note more-note">{locale === 'en' ? 'Related instruments: ' : '相关产品：'}{related.slice(0, 3).map((product, index) => <span key={product.id}>{index > 0 && ' / '}<Link href={localeHref(`/products/${product.slug}`, locale)}>{product.title}</Link></span>)}</p>}
        </div>
        <div className="visual"><Image src={imageOf(s)} alt={(locale === 'en' ? s.coverAltEn : s.coverAlt)?.trim() || s.title} fill sizes="(max-width:700px) 100vw, 50vw" priority /></div>
      </div>
    </section>
    <section className="section light-section"><div className="container">
      <div className="sd-detail-content">
        <h2 className="section-subtitle">{locale === 'en' ? 'Solution overview' : '方案介绍'}</h2>
        <RichContent html={s.contentHtml} lang={locale === 'en' ? 'en' : 'zh-CN'} />
        {gallery.length > 0 && <div className="sd-gallery">{gallery.map((image, index) => <figure key={`${image.src}-${index}`}><img src={image.src} alt={image.label || (locale === 'en' ? `${s.title} solution image` : `${s.title} 方案图片`)} loading="lazy" decoding="async" />{image.label && <figcaption>{image.label}</figcaption>}</figure>)}</div>}
        {s.sourceUrl && <p className="sd-source-note">{locale === 'en' ? 'Source: ' : '资料来源：'}<a href={s.sourceUrl} target="_blank" rel="noreferrer">{locale === 'en' ? 'official website' : '公司官网'}</a></p>}
      </div>
    </div></section>
    <section className="section"><div className="container">
      <SectionHeading locale={locale} title={locale === 'en' ? 'Related products' : '相关产品'} href={localeHref('/products', locale)} linkText={t.solutionAllProducts} />
      {related.length > 0 ? <div className="product-grid">{related.slice(0, 3).map(product => <ProductCard key={product.id} product={product} locale={locale} />)}</div> : <p className="lead">{t.solutionFallback}</p>}
      {stories.length > 0 && <><h2 className="section-subtitle" style={{ marginTop: 48 }}>{locale === 'en' ? 'Related case studies' : '相关案例'}</h2><div className="case-link-list">{stories.slice(0, 4).map(item => <Link key={item.id} href={localeHref(`/cases/${item.slug}`, locale)}><span>{item.title}</span><ArrowUpRight size={18} /></Link>)}</div></>}
    </div></section>
  </div></>
}

export async function StoriesPage({ type, query, locale = 'zh' }: { type: 'cases' | 'insights'; query: Query; locale?: Locale }) {
  const t = dict(locale)
  const catalog = await getCatalog()
  const isCases = type === 'cases'
  const filter = isCases ? value(query, 'group') || value(query, 'type') : value(query, 'type')
  const casesList = catalog.cases.map(item => localizeCase(item, locale) as unknown as SitandaoCase)
  const articlesList = catalog.articles.map(item => localizeArticle(item, locale) as unknown as SitandaoArticle)
  const docs = isCases
    ? casesList.filter(item => !filter || item.groupSlug === filter)
    : articlesList.filter(item => !filter || item.category === filter)
  const caseTabs: [string, string][] = [['', t.contentAll], ...sitandaoCaseGroups.map(group => [group.slug, locale === 'en' ? englishGroupLabel(group.slug, group.title) : group.title] as [string, string])]
  const insightCounts = new Map<string, number>()
  for (const article of articlesList) insightCounts.set(article.category, (insightCounts.get(article.category) || 0) + 1)
  const allInsightTabs: [string, string][] = [['', t.contentAll], ['technology', t.contentTechnology], ['company', t.contentCompany], ['industry', t.contentIndustry]]
  const insightTabs = allInsightTabs.filter(([key]) => !key || (insightCounts.get(key) || 0) > 0)
  const tabs = isCases ? caseTabs : insightTabs

  return <><PageHeading locale={locale} title={isCases ? t.casesTitle : t.insightsTitle} description={isCases ? t.casesDescription : t.insightsDescription} />
    <section className="section"><div className="container">
      <h2 className="sr-only">{isCases ? t.caseList : t.contentList}</h2>
      <nav className="content-tabs" aria-label={t.contentTabs}>{tabs.map(([key, title]) => <Link key={key} href={`${localeHref(`/${type}`, locale)}${key ? `?${isCases ? 'group' : 'type'}=${key}` : ''}`} aria-current={(filter || '') === key ? 'page' : undefined}>{title}</Link>)}</nav>
      <div className="results-bar"><span>{isCases ? (locale === 'en' ? `${docs.length} case studies` : `共 ${docs.length} 个案例`) : (locale === 'en' ? `${docs.length} company news` : `共 ${docs.length} 篇公司新闻`)}</span></div>
      {docs.length ? <div className={isCases ? 'story-grid case-grid' : 'story-grid'}>{docs.map(item => <StoryCard key={item.id} doc={item} type={type} compact={false} locale={locale} />)}</div> : <Empty locale={locale} title={t.contentEmptyTitle} text={t.contentEmptyHint} />}
    </div></section></>
}

export async function StoryPage({ doc: rawDoc, type, locale = 'zh' }: { doc: Article | Case; type: 'cases' | 'insights'; locale?: Locale }) {
  const t = dict(locale)
  const isCases = type === 'cases'
  const doc = isCases
    ? localizeCase(rawDoc, locale) as unknown as SitandaoCase
    : localizeArticle(rawDoc, locale) as unknown as SitandaoArticle
  const catalog = await getCatalog()
  const related = catalog.solutions
    .map(item => localizeSolution(item, locale) as unknown as SitandaoSolution)
    .filter(solution => relationIds(doc.solutions).includes(solution.id))
  const caseDoc = isCases ? doc as SitandaoCase : null
  const gallery = caseDoc
    ? uniqueGalleryImages(caseDoc.contentGallery, doc.contentHtml)
    : uniqueGalleryImages([], doc.contentHtml)
  const listHref = localeHref(`/${type}`, locale)
  const date = isCases ? doc.date : doc.date
  const dateLabel = date ? new Date(`${date}T00:00:00.000Z`).toLocaleDateString(locale === 'en' ? 'en-GB' : 'zh-CN') : ''
  const meta = isCases
    ? `${t.articleBy} · ${caseDoc?.group || (locale === 'en' ? 'Project' : '典型案例')}${dateLabel ? ` · ${dateLabel}` : ''}`
    : `${t.articleBy} · ${dateLabel}`

  return <><JsonLd data={articleJsonLd(doc as unknown as Article, siteURL(), localeHref(`/${type}/${doc.slug}`, locale), isCases ? t.casesTitle : t.insightsTitle)} /><section className="section" style={{ paddingTop: 0 }}><div className="container article-layout">
    <Breadcrumbs locale={locale} items={[{ label: isCases ? t.casesTitle : t.insightsTitle, href: listHref }, { label: doc.title }]} />
    <header className="article-header">
      <h1>{doc.title}</h1>
      {locale === 'en' && hasChineseCopy(doc) && <p className="translation-note">{t.localeNotice}</p>}
      <p className="lead">{doc.description}</p>
      <div className="article-meta">{meta}</div>
    </header>
    <Image className="article-image" src={imageOf(doc)} alt={(locale === 'en' ? doc.coverAltEn : doc.coverAlt)?.trim() || doc.title} width={1100} height={580} priority />
    <RichContent html={doc.contentHtml} lang={locale === 'en' ? 'en' : 'zh-CN'} />
    {gallery.length > 0 && <><h2 className="section-subtitle">{t.photoGallery}</h2><div className="case-gallery">{gallery.map((item, index) => <figure key={`${item.src}-${index}`}><img src={item.src} alt={item.label || doc.title} loading="lazy" decoding="async" />{item.label && <figcaption>{item.label}</figcaption>}</figure>)}</div></>}
    {doc.sourceUrl && <p className="source-note">{t.sourceNotePrefix}<a href={doc.sourceUrl} target="_blank" rel="noreferrer">{t.sourceNoteLink}</a>{t.sourceNoteSuffix}</p>}
    {related.length > 0 && <><h2 className="section-subtitle">{t.relatedSolutionHeading}</h2><div className="related-links">{related.map(solution => <Link key={solution.id} href={localeHref(`/solutions/${solution.slug}`, locale)}>{solution.title}<ArrowUpRight size={17} /></Link>)}</div></>}
    {isCases && <p className="source-note case-boundary">{locale === 'en' ? 'Case studies are compiled from public project information. Specific configuration, scope and outcomes are subject to the contract and on-site acceptance.' : '案例内容依据项目公开资料整理；具体配置、交付范围与实施效果以合同及现场验收为准。'}</p>}
    <div className="button-row" style={{ marginTop: 38 }}><Button variant="outline" asChild><Link href={listHref}>{locale === 'en' ? 'Back to list' : isCases ? '返回全部案例' : '返回全部公司新闻'}</Link></Button><Button asChild><Link href={`${localeHref('/contact', locale)}?subject=${encodeURIComponent(doc.title)}#inquiry-form`}>{locale === 'en' ? 'Talk to our team' : '咨询相关方案'} <ArrowUpRight size={17} /></Link></Button></div>
  </div></section></>
}

export async function SearchPage({ query, locale = 'zh' }: { query: Query; locale?: Locale }) {
  const t = dict(locale)
  const { products, solutions, cases, articles } = await getCatalog('search')
  const term = value(query, 'q').trim().slice(0, 100)
  const types = locale === 'en'
    ? { product: 'Product', solution: 'Solution', case: 'Case study', article: 'Insight' }
    : { product: '产品', solution: '解决方案', case: '典型案例', article: '公司新闻' }
  const data = [
    ...products.map(item => ({ ...localizeProduct(item, locale), searchText: bilingualSearchText(item, localizeProduct(item, 'en')), type: types.product, href: localeHref(`/products/${item.slug}`, locale) })),
    ...solutions.map(item => ({ ...localizeSolution(item, locale), searchText: bilingualSearchText(item, localizeSolution(item, 'en')), type: types.solution, href: localeHref(`/solutions/${item.slug}`, locale) })),
    ...cases.map(item => ({ ...localizeCase(item, locale), searchText: bilingualSearchText(item, localizeCase(item, 'en')), type: types.case, href: localeHref(`/cases/${item.slug}`, locale) })),
    ...articles.map(item => ({ ...localizeArticle(item, locale), searchText: bilingualSearchText(item, localizeArticle(item, 'en')), type: types.article, href: localeHref(`/insights/${item.slug}`, locale) })),
  ]
  const matched = term ? data.filter(item => matchesSearch(item.searchText, term)) : []
  const result = term
    ? [...matched].sort((a, b) => {
      const order = [types.product, types.solution, types.case, types.article]
      return order.indexOf(a.type) - order.indexOf(b.type)
    })
    : []
  const hot = locale === 'en'
    ? ['nutrient analyzer', 'ocean buoy', 'estuary monitoring', 'food safety testing']
    : ['营养盐分析仪', '海洋生态浮标', '入海口监测', '食品安全检测']

  return <><PageHeading locale={locale} label="SEARCH" title={t.searchTitle} description={t.searchDescription} /><section className="section"><div className="container">
    <form action={localeHref('/search', locale)} className="search-form"><div className="search-input"><Search size={19} /><input name="q" defaultValue={term} placeholder={t.searchPlaceholder} aria-label={t.searchAria} maxLength={100} required /></div><Button type="submit">{t.searchButton} <Search size={17} /></Button></form>
    {term ? <><div className="results-bar">{t.searchFound(term, result.length)}</div>{result.length ? <div className="search-results">{result.map(item => <Link key={item.href} href={item.href}><span className="meta">{item.type}</span><h2>{item.title}</h2><p>{item.description}</p></Link>)}</div> : <><Empty locale={locale} /><div className="related-links empty-suggestions">{hot.map(keyword => <Link key={keyword} href={`${localeHref('/search', locale)}?q=${encodeURIComponent(keyword)}`}>{keyword}<ArrowUpRight size={17} /></Link>)}</div></>}</> : <div style={{ marginTop: 30 }}><p className="source-note">{t.searchHot}</p><div className="related-links">{hot.map(keyword => <Link key={keyword} href={`${localeHref('/search', locale)}?q=${encodeURIComponent(keyword)}`}>{keyword}<ArrowUpRight size={17} /></Link>)}</div></div>}
  </div></section></>
}
