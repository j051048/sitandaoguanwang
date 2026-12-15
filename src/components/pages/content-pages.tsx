import { selectorEnabled, selectorPath } from '@/lib/school-selector/input'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowUpRight, ChevronDown, Search } from 'lucide-react'
import { industrySlugs, industryDescriptions, industryMeta, industryMetaEn } from '@/lib/constants'
import { getCatalog, imageOf, relatedTo } from '@/lib/catalog'
import { dict, localeHref, type Locale } from '@/lib/i18n'
import { localizeArticle, localizeCase, localizeProduct, localizeSolution } from '@/lib/content-i18n'
import { Breadcrumbs, CheckList, Empty, PageHeading, ProductCard, SectionHeading, SolutionIcon, StoryCard, TextSections } from '../site'
import { Button } from '../ui/button'
import type { Article, Case, Solution } from '@/payload-types'
import { value, type Query } from './catalog-pages'
import { bilingualSearchText, hasChineseCopy, matchesSearch } from '@/lib/bilingual-search'
import { listedSolutions } from '@/lib/solution-presentation'
import { displayModel } from '@/lib/product-kind'
import { schoolSearchEntry } from './school-food-safety'
import { schoolGuideEntry } from './school-kitchen-guide'
import { directoryEntry } from './school-directory'
import { JsonLd } from '../json-ld'
import { SolutionArchitectureBand } from '../solution-architecture-band'
import { SolutionCinemaCarousel, type SolutionCinemaSlide } from '../solution-cinema-carousel'
import { articleJsonLd, solutionJsonLd } from '@/lib/structured-data'
import { siteURL } from '@/lib/constants'

export async function SolutionsPage({ locale = 'zh' }: { locale?: Locale }) {
  const t = dict(locale)
  const catalog = await getCatalog()
  const solutions = catalog.solutions.map(s => localizeSolution(s, locale))
  const industries = listedSolutions(solutions)
  const services = ['testing-equipment', 'custom-development']
  const groups = [
    { title: locale === 'en' ? 'Industries' : '按行业选择', items: industries.filter(s => industrySlugs.includes(s.slug) && !services.includes(s.slug)) },
    { title: locale === 'en' ? 'Equipment and services' : '配套设备与服务', items: industries.filter(s => services.includes(s.slug)) },
    { title: locale === 'en' ? 'Technical solutions' : '专项技术方案', items: industries.filter(s => !industrySlugs.includes(s.slug)) },
  ]
  const products = catalog.products.map(p => localizeProduct(p, locale))
  const schoolHref = localeHref('/solutions/school-food-safety', locale)
  const schoolSelectorHref = selectorEnabled
    ? localeHref(selectorPath, locale) + '#solutions'
    : schoolHref + '#sample-selection'
  const schoolSlide: SolutionCinemaSlide = {
    id: 'school-food-safety',
    eyebrow: locale === 'en' ? 'School food safety · AI School Kitchen' : '校园食安专推 · AI 阳光智慧食堂',
    title: locale === 'en' ? 'Where does a lunch record begin?' : '午餐的记录，从哪开始？',
    description: locale === 'en'
      ? 'From morning receiving dockets to lunch sample retention labels, link rapid testing, retention and weekly menu disclosure by batch in one three-portal workflow.'
      : '从早晨的验货单到午餐的留样标签，按批次把食材快检、智能留样和带量食谱公示串进同一套三端协同台账。',
    image: '/images/school-oversight.webp',
    imageAlt: locale === 'en' ? 'School food safety digital supervision overview' : '校园食安监管与食堂留痕场景示意',
    primary: {
      label: locale === 'en' ? 'Open interactive kitchen topic' : '进入校园食安专题',
      href: schoolHref,
    },
    secondary: selectorEnabled
      ? { label: locale === 'en' ? 'Start kitchen selector' : '开始校园设备选型', href: schoolSelectorHref }
      : { label: locale === 'en' ? 'Match existing equipment' : '已有设备怎么配', href: schoolSelectorHref },
    flows: [
      { label: locale === 'en' ? 'Receiving & checks' : '进校验收', href: schoolHref + '#school-day-receive' },
      { label: locale === 'en' ? 'Testing & retention' : '快检与留样', href: schoolHref + '#sample-selection' },
      { label: locale === 'en' ? 'Menu disclosure' : '食谱公示', href: schoolHref + '#school-day-menu' },
    ],
  }
  const solutionSlides: SolutionCinemaSlide[] = groups[0].items.map(s => {
    const href = localeHref(`/solutions/${s.slug}`, locale)
    const title = locale === 'en' ? industryMetaEn[s.slug]?.title || s.title : s.title
    const description = locale === 'en'
      ? industryMetaEn[s.slug]?.description || s.description
      : industryDescriptions[s.slug] || s.description
    const related = products.filter(p => relatedTo(p.solutions, s.id))
    const flowItems = related.slice(0, 3).map(p => ({
      label: displayModel(p, locale) || p.title,
      href: localeHref(`/products/${p.slug}`, locale),
    }))
    const fallbackFlows = (s.benefits || []).slice(0, 3).map(benefit => ({ label: benefit.text, href }))
    return {
      id: `solution-${s.id}`,
      eyebrow: locale === 'en'
        ? `Industry solution · ${industryMetaEn[s.slug]?.tag || s.slug}`
        : `行业解决方案 · ${industryMeta[s.slug]?.tag || s.slug}`,
      title,
      description,
      image: imageOf(s),
      imageAlt: (locale === 'en' ? s.coverAltEn : s.coverAlt)?.trim() || title,
      primary: { label: locale === 'en' ? 'View solution' : '查看解决方案', href },
      secondary: {
        label: locale === 'en' ? 'Consult this solution' : '咨询该方案',
        href: localeHref('/contact', locale) + '?subject=' + encodeURIComponent(title),
      },
      flows: flowItems.length ? flowItems : fallbackFlows,
    }
  })
  const cinemaSlides = [schoolSlide, ...solutionSlides]
  return <><PageHeading locale={locale} title={t.solutionsTitle} description={t.solutionsDescription} />
    <section className="section"><div className="container">
      <SolutionCinemaCarousel
        slides={cinemaSlides}
        regionLabel={locale === 'en' ? 'Featured solutions' : '行业解决方案推荐'}
        previousLabel={locale === 'en' ? 'Previous slide' : '上一条解决方案'}
        nextLabel={locale === 'en' ? 'Next slide' : '下一条解决方案'}
      />
      {groups.filter(group => group.items.length).map((group, groupIndex) => <section key={group.title} className="solution-group">
        <h2>{group.title}</h2>
      <div className={groupIndex === 0 ? 'industry-grid industry-grid--industries' : 'industry-grid'}>
        {group.items.map(s => <Link className="industry-item" key={s.id} href={localeHref(`/solutions/${s.slug}`, locale)}><SolutionIcon name={s.icon} /><h3>{locale === 'en' ? industryMetaEn[s.slug]?.title || s.title : s.title}</h3><p>{locale === 'en' ? industryMetaEn[s.slug]?.description || s.description : industryDescriptions[s.slug] || s.description}</p><ArrowUpRight className="industry-arrow" size={19} /></Link>)}
        {groupIndex === 0 && (
          <Link className="industry-item industry-item--school" href={schoolHref}>
            <SolutionIcon name="UtensilsCrossed" />
            <h3>{locale === 'en' ? 'School food safety solution' : '校园食安解决方案'}</h3>
            <p>{locale === 'en'
              ? 'Three connected portals for receiving, testing, retention, menus and family disclosure.'
              : '三端协同，覆盖进校验收、快检留样、带量食谱与家长公示。'}</p>
            <span className="industry-school-tags">
              {locale === 'en' ? 'Three portals · Eight capabilities · Configure by school' : '三端协同 · 八项能力 · 按校配置'}
            </span>
            <Image
              className="industry-school-thumb"
              src="/images/school-kitchen.webp"
              alt={locale === 'en' ? 'School canteen kitchen' : '学校食堂后厨场景'}
              width={560}
              height={270}
              sizes="(max-width: 700px) 100vw, 260px"
            />
            <ArrowUpRight className="industry-arrow" size={19} />
          </Link>
        )}
      </div>
      </section>)}
      <div className="solution-service-links"><Link href={localeHref('/products', locale)}>{t.solutionEquipment} <ArrowUpRight size={17} /></Link><Link href={localeHref('/solutions/custom-development', locale)}>{t.solutionCustom} <ArrowUpRight size={17} /></Link><Link href={localeHref('/contact', locale)}>{t.solutionConsult} <ArrowUpRight size={17} /></Link></div>
    </div></section></>
}

export async function SolutionPage({ solution: raw, locale = 'zh' }: { solution: Solution; locale?: Locale }) {
  const t = dict(locale)
  const catalog = await getCatalog()
  const s = localizeSolution(raw, locale)
  const products = catalog.products.map(p => localizeProduct(p, locale))
  const cases = catalog.cases.map(c => localizeCase(c, locale))
  const related = products.filter(p => relatedTo(p.solutions, s.id))
  const stories = cases.filter(c => relatedTo(c.solutions, s.id) && c.kind === 'application')
  const title = locale === 'en' || s.title.endsWith('解决方案') || s.slug === 'custom-development' ? s.title : s.title + '解决方案'
  return <><JsonLd data={solutionJsonLd(s, siteURL(), localeHref(`/solutions/${s.slug}`, locale))} /><div className="solution-simple">
    <section className="container"><Breadcrumbs locale={locale} items={[{ label: t.solutionsTitle, href: localeHref('/solutions', locale) }, { label: s.title }]} />
      <div className="solution-detail-hero"><div><h1>{title}</h1>{locale === 'en' && hasChineseCopy(s) && <p className="translation-note">{t.localeNotice}</p>}<p className="lead">{locale === 'en' ? (industryMetaEn[s.slug]?.description || s.description) : (industryDescriptions[s.slug] || s.subtitle || s.description)}</p><p className="source-note">{t.solutionAudience}{s.audience}</p><h2 className="subheading">{t.solutionProblems}</h2><CheckList items={s.painPoints?.slice(0, 3)} /><Button asChild><Link href={`${localeHref('/contact', locale)}?subject=${encodeURIComponent(title)}`}>{t.solutionConsult} <ArrowUpRight size={17} /></Link></Button></div><div className="visual"><Image src={imageOf(s)} alt={(locale === 'en' ? s.coverAltEn : s.coverAlt)?.trim() || s.title} fill sizes="(max-width:700px) 100vw, 50vw" priority /></div></div>
    </section>
    <section className="section light-section"><div className="container">
      <h2 className="section-subtitle">{t.solutionProvides}</h2><CheckList items={s.benefits?.slice(0, 3)} />
      <details className="content-disclosure solution-details"><summary>{t.solutionDetails} <ChevronDown size={17} /></summary><p>{s.description}</p>{(s.benefits?.length || 0) > 3 && <CheckList items={s.benefits?.slice(3)} />}{(s.painPoints?.length || 0) > 3 && <CheckList items={s.painPoints?.slice(3)} />}<p className="implementation-path">{s.steps?.map(step => step.text).join(' → ')}</p><TextSections sections={s.sections} /></details>
    </div></section>
    <SolutionArchitectureBand slug={s.slug} locale={locale} />
    <section className="section"><div className="container">
      <SectionHeading locale={locale} title={t.solutionRelated} href={localeHref(`/products?solution=${s.slug}`, locale)} linkText={t.solutionAllProducts} />
      {related.length > 0 ? <div className="product-grid">{related.slice(0, 3).map(p => <ProductCard key={p.id} product={p} locale={locale} />)}</div> : <p className="lead">{t.solutionFallback}</p>}
      {stories.length > 0 && <div className="case-link-list">{stories.slice(0, 2).map(c => <Link key={c.id} href={localeHref(`/cases/${c.slug}`, locale)}><span>{c.title}</span><ArrowUpRight size={18} /></Link>)}</div>}
    </div></section>
  </div></>
}

export async function StoriesPage({ type, query, locale = 'zh' }: { type: 'cases' | 'insights'; query: Query; locale?: Locale }) {
  const t = dict(locale)
  const catalog = await getCatalog()
  const isCases = type === 'cases'
  const filter = value(query, 'type')
  const casesList = catalog.cases.map(c => localizeCase(c, locale))
  const articlesList = catalog.articles.map(a => localizeArticle(a, locale))
  const docs = isCases ? casesList.filter(c => c.kind === (filter === 'research' ? 'research' : 'application')) : articlesList.filter(a => !filter || a.category === filter)
  const tabs = isCases ? [] : [['', t.contentAll], ['technology', t.contentTechnology], ['company', t.contentCompany], ['industry', t.contentIndustry]]
  return <><PageHeading locale={locale} title={isCases ? (filter === 'research' ? t.casesResearchTitle : t.casesTitle) : t.insightsTitle} description={isCases ? t.casesDescription : t.insightsDescription} />
    <section className="section"><div className="container">
      <h2 className="sr-only">{isCases ? t.caseList : t.contentList}</h2>
      {tabs.length > 0 && <nav className="content-tabs" aria-label={t.contentTabs}>{tabs.map(([key, title]) => <Link key={key} href={`${localeHref(`/${type}`, locale)}${key ? `?type=${key}` : ''}`} aria-current={filter === key ? 'page' : undefined}>{title}</Link>)}</nav>}
      <div className="results-bar"><span>{isCases ? (locale === 'en' ? `${docs.length} case studies` : `共 ${docs.length} 个案例`) : (locale === 'en' ? `${docs.length} insights` : `共 ${docs.length} 篇洞察`)}</span></div>
      {docs.length ? <div className={isCases ? 'story-grid case-grid' : 'story-grid'}>{docs.map(d => <StoryCard key={d.id} doc={d} type={type} compact={isCases} locale={locale} />)}</div> : <Empty locale={locale} title={t.contentEmptyTitle} text={t.contentEmptyHint} />}
    </div></section></>
}

export async function StoryPage({ doc: rawDoc, type, locale = 'zh' }: { doc: Article | Case; type: 'cases' | 'insights'; locale?: Locale }) {
  const t = dict(locale)
  const doc = 'kind' in rawDoc ? localizeCase(rawDoc, locale) : localizeArticle(rawDoc, locale)
  const catalog = await getCatalog()
  const isCases = type === 'cases'
  const related = catalog.solutions.map(item => localizeSolution(item, locale)).filter(s => relatedTo(doc.solutions, s.id))
  const gallery = isCases && 'gallery' in doc ? (doc.gallery || []).filter(item => item.imagePath || item.image) : []
  const listHref = localeHref(`/${type}`, locale)
  const caseDate = 'publishedDate' in doc && doc.publishedDate ? new Date(doc.publishedDate).toLocaleDateString(locale === 'en' ? 'en-GB' : 'zh-CN') : ''
  const meta = isCases
    ? `${t.articleBy} · ${'kind' in doc && doc.kind === 'research' ? t.articleResearch : t.articleProject}${'location' in doc && doc.location ? ` · ${doc.location}` : ''}${caseDate ? ` · ${caseDate}` : ''}`
    : `${t.articleBy} · ${new Date((doc as Article).publishedDate).toLocaleDateString(locale === 'en' ? 'en-GB' : 'zh-CN')}`
  return <><JsonLd data={articleJsonLd(doc, siteURL(), localeHref(`/${type}/${doc.slug}`, locale), isCases ? t.casesTitle : t.insightsTitle)} /><section className="section" style={{ paddingTop: 0 }}><div className="container article-layout"><Breadcrumbs locale={locale} items={[{ label: isCases ? t.casesTitle : t.insightsTitle, href: listHref }, { label: doc.title }]} /><header className="article-header"><h1>{doc.title}</h1>{locale === 'en' && hasChineseCopy(doc) && <p className="translation-note">{t.localeNotice}</p>}<p className="lead">{doc.description}</p><div className="article-meta">{meta}</div></header><Image className="article-image" src={imageOf(doc)} alt={(locale === 'en' ? doc.coverAltEn : doc.coverAlt)?.trim() || doc.title} width={1100} height={580} priority /><TextSections sections={doc.sections} />{gallery.length > 0 && <><h2 className="section-subtitle">{t.photoGallery}</h2><div className="case-gallery">{gallery.map((item, index) => <figure key={item.id || index}><Image src={imageOf(item)} alt={item.caption || doc.title} width={900} height={675} sizes="(max-width:700px) 100vw, 400px" />{item.caption && <figcaption>{item.caption}</figcaption>}</figure>)}</div></>}{doc.sourceUrl && <p className="source-note">{t.sourceNotePrefix}<a href={doc.sourceUrl} target="_blank" rel="noreferrer">{t.sourceNoteLink}</a>{t.sourceNoteSuffix}</p>}{related.length > 0 && <><h2 className="section-subtitle">{t.relatedSolutionHeading}</h2><div className="related-links">{related.map(s => <Link key={s.id} href={localeHref(`/solutions/${s.slug}`, locale)}>{s.title}<ArrowUpRight size={17} /></Link>)}</div></>}{isCases && <p className="source-note case-boundary">{locale === 'en' ? 'Case studies are compiled from public project information. Specific configuration, scope and outcomes are subject to the contract and on-site acceptance.' : '案例内容依据项目公开资料整理；具体配置、交付范围与实施效果以合同及现场验收为准。'}</p>}<div className="button-row" style={{ marginTop: 38 }}><Button variant="outline" asChild><Link href={listHref}>{isCases ? t.backToCases : t.backToInsights}</Link></Button><Button asChild><Link href={`${localeHref('/contact', locale)}?subject=${encodeURIComponent(doc.title)}`}>{t.discussRequirement} <ArrowUpRight size={17} /></Link></Button></div></div></section></>
}

export async function SearchPage({ query, locale = 'zh' }: { query: Query; locale?: Locale }) {
  const t = dict(locale)
  const { products, solutions, cases, articles } = await getCatalog('search')
  const term = value(query, 'q').trim().slice(0, 100)
  const types = locale === 'en'
    ? { product: 'Product', solution: 'Solution', case: 'Case study', article: 'Insight' }
    : { product: '产品', solution: '解决方案', case: '应用案例', article: '新闻洞察' }
  const data = [
    { title: locale === 'en' ? 'Sample cabinets and AI weighing stations' : '智能留样柜、AI 留样仪与二合一选型',
      description: locale === 'en' ? 'Compare weighing, labelling and refrigerated storage.' : '按现有冷藏、称重和打签条件选择留样设备。',
      href: localeHref('/solutions/school-food-safety', locale) + '#sample-selection', type: types.product,
      searchText: '学校食堂 校园食安 智能留样柜 ai智能留样仪 留样柜和留样仪二合一 留样设备 双门 称重打签 school kitchen sample cabinet ai sample station combined unit' },
    ...(selectorEnabled ? [{title:locale==='en'?'School kitchen equipment selector':'校园食安选型助手',
      description:locale==='en'?'Check what can be reused and plan a first trial.':'先核对现有条件，再决定需要补什么。',
      href:localeHref(selectorPath,locale), type:types.solution,
      searchText:'校园食安选型助手 留样设备怎么选 食堂设备接入 校园设备选型 school kitchen equipment selector'}] : []),
    { ...schoolSearchEntry(locale), type: types.solution },
    { ...directoryEntry(locale), type: types.solution },
    { ...schoolGuideEntry(locale), type: locale === 'en' ? 'Operating guide' : '操作指南' },
    ...products.map(d => ({ ...localizeProduct(d, locale), searchText: bilingualSearchText(d, localizeProduct(d, 'en')), type: types.product, href: localeHref(`/products/${d.slug}`, locale) })),
    ...solutions.map(d => ({ ...localizeSolution(d, locale), searchText: bilingualSearchText(d, localizeSolution(d, 'en')), type: types.solution, href: localeHref(`/solutions/${d.slug}`, locale) })),
    ...cases.map(d => ({ ...localizeCase(d, locale), searchText: bilingualSearchText(d, localizeCase(d, 'en')), type: types.case, href: localeHref(`/cases/${d.slug}`, locale) })),
    ...articles.map(d => ({ ...localizeArticle(d, locale), searchText: bilingualSearchText(d, localizeArticle(d, 'en')), type: types.article, href: localeHref(`/insights/${d.slug}`, locale) })),
  ]
  const matched = term ? data.filter(d => matchesSearch(d.searchText, term)) : []
  const modelIntent = /(?:^|\s)(?:FD|EFD|PTR|UVP|AGR|ZHZ)[-_ ]?[A-Z0-9]/i.test(term)
  const guideIntent = /留样|食谱|巡更|晨检|接入|验收|操作|工作流程|设备配置|patrol|sample retention|menu planning|operating guide/i.test(term)
  const result = !term ? [] : matched.sort((a, b) => {
    const rank = (item: typeof matched[number]) => {
      if (!modelIntent && /怎么选|选型|设备接入|equipment selector/i.test(term) && item.href.endsWith(selectorPath)) return -2
      if (/留样柜|留样仪|二合一|留样设备|sample cabinet|sample station|combined unit/i.test(term) && item.href.endsWith('#sample-selection')) return -1
      if (modelIntent) return item.type === types.product ? 0 : 1
      if (guideIntent) return item.href.includes('/support/school-kitchen') ? 0 : 1
      return item.type === types.solution ? 0 : 1
    }
    return rank(a) - rank(b)
  })
  const hot = locale === 'en' ? ['school food safety', 'food', 'agriculture', 'water'] : ['学校食安平台', '食品安全快检', '农业', '水质']
  return <><PageHeading locale={locale} label="SEARCH" title={t.searchTitle} description={t.searchDescription} /><section className="section"><div className="container"><form action={localeHref('/search', locale)} className="search-form"><div className="search-input"><Search size={19} /><input name="q" defaultValue={term} placeholder={t.searchPlaceholder} aria-label={t.searchAria} maxLength={100} required /></div><Button type="submit">{t.searchButton} <Search size={17} /></Button></form>{term ? <><div className="results-bar">{t.searchFound(term, result.length)}</div>{result.length ? <div className="search-results">{result.map(d => <Link key={d.href} href={d.href}><span className="meta">{d.type}</span><h2>{d.title}</h2><p>{d.description}</p></Link>)}</div> : <><Empty locale={locale} /><div className="related-links empty-suggestions">{hot.map(k => <Link key={k} href={`${localeHref('/search', locale)}?q=${encodeURIComponent(k)}`}>{k}<ArrowUpRight size={17} /></Link>)}</div></>}</> : <div style={{ marginTop: 30 }}><p className="source-note">{t.searchHot}</p><div className="related-links">{hot.map(k => <Link key={k} href={`${localeHref('/search', locale)}?q=${encodeURIComponent(k)}`}>{k}<ArrowUpRight size={17} /></Link>)}</div></div>}</div></section></>
}
