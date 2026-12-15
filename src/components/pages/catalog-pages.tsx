import { schoolSolutionGroups, schoolGroupInquiryHref } from '@/data/school-solution-groups'
import { isSchoolCategoryProduct, matchesProductCategory, matchesSchoolGroup, schoolInstrument, sortCategoryProducts } from '@/lib/school-instrument'
import Image from 'next/image'
import Link from 'next/link'
import { SchoolEquipmentSidebar } from './school-equipment'
import { Suspense } from 'react'
import { ArrowRight, ArrowUpRight, Check, ChevronDown, FolderOpen, LoaderCircle, MapPin, RotateCcw, Search, SlidersHorizontal, Scale, X } from 'lucide-react'
import { getCatalog, imageOf, productImageOf, relatedTo } from '@/lib/catalog'
import { categories, categoryName, industrySlugs, siteURL } from '@/lib/constants'
import { dict, localeHref, type Locale } from '@/lib/i18n'
import { localizeCase, localizeProduct, localizeSolution } from '@/lib/content-i18n'
import { productName } from '@/lib/product-presentation'
import { missingTranslationNote } from '@/lib/seo-fields'
import { displayModel, modelOf, productKindOf } from '@/lib/product-kind'
import { bilingualSearchText, hasChineseCopy, matchesSearch } from '@/lib/bilingual-search'
import { inquirySubject } from '@/lib/inquiry-subject'
import { casesForProduct, structureProductSections } from '@/lib/product-cases'
import { ProductCardImage } from '../product-card-image'
import { JsonLd } from '../json-ld'
import { productJsonLd } from '@/lib/structured-data'
import { ProductComparison } from '../product-comparison'
import '../product-tools.css'
import { Breadcrumbs, Empty, PageHeading, ProductCard, SectionHeading } from '../site'
import { PendingSubmit } from '../pending-submit'
import { ProductContextLink, ProductDetailNav, ProductInquiryLink } from '../product-detail-nav'
import { Button } from '../ui/button'
import type { Product, Solution } from '@/payload-types'

export type Query = Record<string, string | string[] | undefined>
export const value = (q: Query, key: string) => typeof q[key] === 'string' ? q[key] as string : ''
function url(base: string, q: Query, changes: Record<string, string>) { const params = new URLSearchParams(); for (const [k, v] of Object.entries(q)) if (typeof v === 'string' && v) params.set(k, v); for (const [k, v] of Object.entries(changes)) v ? params.set(k, v) : params.delete(k); return `${base}?${params}` }
function catName(slug: string, locale: Locale) { const found = categories.find(c => c.slug === slug); return (locale === 'en' ? found?.nameEn : found?.name) || categoryName(slug) }

export async function ProductsPage({ category, query, locale = 'zh' }: { category?: string; query: Promise<Query>; locale?: Locale }) {
  const t = dict(locale)
  const catalog = await getCatalog()
  const products = catalog.products.map(p => ({ ...localizeProduct(p, locale), forSchool: isSchoolCategoryProduct(p), searchText: bilingualSearchText(p, localizeProduct(p, 'en')) }))
  const solutions = catalog.solutions.map(s => localizeSolution(s, locale))
  const selectedCategory = categories.find(c => c.slug === category)
  const visibleCategories = categories.filter(c => products.some(p => matchesProductCategory(p, c.slug)))
  const base = localeHref(category ? `/products/category/${category}` : '/products', locale)
  const categoryLabel = selectedCategory ? catName(selectedCategory.slug, locale) : ''
  const initialProducts = sortCategoryProducts(products.filter(p => matchesProductCategory(p, category)), category).slice(0, 9)
  const benchItems = !category
    ? ['efd-f', 'efd-f1560', 'zhz-bd950']
        .map(slug => products.find(p => p.slug === slug))
        .filter((p): p is NonNullable<typeof p> => Boolean(p && productImageOf(p)))
    : []
  return <>
    <PageHeading
      locale={locale}
      title={selectedCategory ? categoryLabel : t.productsTitle}
      description={selectedCategory ? (locale === 'en' ? selectedCategory.descriptionEn : selectedCategory.description) : t.productsDescription}
      crumbs={category ? [{ label: t.productsTitle, href: localeHref('/products', locale) }, { label: categoryLabel }] : undefined}
      aside={benchItems.length === 3 ? (
        <div className="catalog-bench" aria-label={locale === 'en' ? 'Featured instruments' : '代表检测装备'}>
          {benchItems.map(item => (
            <Link key={item.slug} href={localeHref(`/products/${item.slug}`, locale)} className="catalog-bench__item">
              <Image
                src={productImageOf(item)}
                alt={item.title}
                width={260}
                height={220}
                priority
                sizes="(max-width: 760px) 28vw, 180px"
              />
              <span>{displayModel(item, locale)}</span>
            </Link>
          ))}
        </div>
      ) : undefined}
    />
    <section className="section catalog-section"><div className="container filter-layout">
      <aside className="filter-sidebar"><h2>{t.categories}</h2><div className="category-scroll-wrapper"><nav className="category-list" aria-label={t.categories}>
        <Link href={localeHref('/products', locale)} className={!category ? 'active' : ''} aria-current={!category ? 'page' : undefined}>{t.allProducts} <span>{products.length}</span></Link>
        {visibleCategories.map(c => <Link key={c.slug} href={localeHref(`/products/category/${c.slug}`, locale)} className={category === c.slug ? 'active' : ''} aria-current={category === c.slug ? 'page' : undefined}>{locale === 'en' ? c.nameEn : c.name}<span>{products.filter(p => matchesProductCategory(p, c.slug)).length}</span></Link>)}
      </nav></div>{!category && <SchoolEquipmentSidebar locale={locale} />}</aside>
      <div className="catalog-results">
        <Suspense fallback={<>
          <div className="catalog-results-loading" role="status">{t.loadingProducts}</div>
          <noscript>
            <p className="source-note">{locale === 'en' ? 'Browse the first products in this category. Enable JavaScript to filter or see more results.' : '下方显示此分类的首批产品。启用 JavaScript 后可使用筛选和分页。'}</p>
            <div className="product-grid">
              {initialProducts.map(product => <ProductCard key={product.id} product={product} locale={locale} />)}
            </div>
            {!initialProducts.length && <Empty title={t.emptyCategoryTitle} text={t.emptyCategoryHint} locale={locale} />}
          </noscript>
        </>}>
          <CatalogResults base={base} category={category} query={query} products={products} solutions={solutions} locale={locale} />
        </Suspense>
      </div>
    </div></section>
  </>
}

async function CatalogResults({ base, category, query, products, solutions, locale }: { base: string; category?: string; query: Promise<Query>; products: (Product & { forSchool: boolean; searchText: string })[]; solutions: Solution[]; locale: Locale }) {
  const t = dict(locale)
  const params = await query
  const term = value(params, 'q').trim().slice(0, 100)
  const solution = solutions.find(s => s.slug === value(params, 'solution'))
  const group = schoolSolutionGroups.find(g => value(params, 'solution') === 'school-group-' + g.key)
  const school = !!group || value(params, 'solution') === 'school-food-safety'
  const schoolLabel = group ? group[locale].name : locale === 'en' ? 'School kitchen testing' : '学校食堂快检'
  const hasFilters = Boolean(term || school || solution || value(params, 'sort'))
  if (term) {
    const search = await getCatalog('search')
    const texts = new Map(search.products.map(p => [p.id, bilingualSearchText(p, localizeProduct(p, 'en'))]))
    products = products.map(p => ({ ...p, searchText: texts.get(p.id) ?? p.searchText }))
  }
  let result = products.filter(p => matchesProductCategory(p, category) && (group ? matchesSchoolGroup(p, group) : school ? p.forSchool : !solution || relatedTo(p.solutions, solution.id)) && matchesSearch(p.searchText, term))
  if (value(params, 'sort') === 'name') result = [...result].sort((a, b) => a.title.localeCompare(b.title, locale === 'en' ? 'en' : 'zh-CN'))
  else result = sortCategoryProducts(result, category)
  const perPage = 9
  const totalPages = Math.max(1, Math.ceil(result.length / perPage))
  const page = Math.min(totalPages, Math.max(1, Number.parseInt(value(params, 'page')) || 1))
  const sortValue = value(params, 'sort')
  const activeFilters: { label: string; href: string }[] = []
  if (category) activeFilters.push({ label: `${locale === 'en' ? 'Category' : '分类'}：${catName(category, locale)}`, href: url(localeHref('/products', locale), params, { page: '' }) })
  if (term) activeFilters.push({ label: `${locale === 'en' ? 'Search' : '搜索'}：“${term}”`, href: url(base, params, { q: '', page: '' }) })
  if (school) activeFilters.push({ label: schoolLabel, href: url(base, params, { solution: '', page: '' }) })
  else if (solution) activeFilters.push({ label: `${t.industry}：${solution.title}`, href: url(base, params, { solution: '', page: '' }) })
  if (sortValue) activeFilters.push({ label: `${t.sort}：${sortValue === 'name' ? t.sortName : t.sortRecommended}`, href: url(base, params, { sort: '', page: '' }) })
  return <>
        <form action={base} className="catalog-search">
          <div className="catalog-search-row"><div className="search-input"><Search size={18} /><input name="q" defaultValue={term} aria-label={t.productSearchAria} placeholder={t.productSearchPlaceholder} maxLength={100} /></div><PendingSubmit className="button button-primary button-icon" ariaLabel={t.productSearchButton} pendingLabel={t.loadingProducts} pending={<LoaderCircle size={18} className="animate-spin" />}><Search size={19} /></PendingSubmit>{hasFilters && <Link href={base} className="icon-button" title={t.clearFiltersTitle} aria-label={t.clearFiltersTitle}><RotateCcw size={18} /></Link>}</div>
          <details className="advanced-filters" open={Boolean(school || solution || value(params, 'sort'))}><summary><SlidersHorizontal size={16} />{t.moreFilters}{solution && <span> · {solution.title}</span>}<ChevronDown size={15} /></summary><div className="advanced-filter-fields">
            <label htmlFor="filter-solution">{t.industry}<select id="filter-solution" name="solution" aria-label={t.industry} defaultValue={group ? 'school-group-' + group.key : school ? 'school-food-safety' : solution?.slug || ''}><option value="">{t.allIndustries}</option><option value="school-food-safety">{schoolLabel}</option>{schoolSolutionGroups.map(g => <option key={g.key} value={'school-group-' + g.key}>{g[locale].name}</option>)}{solutions.filter(s => industrySlugs.includes(s.slug) || s.id === solution?.id).map(s => <option key={s.id} value={s.slug}>{s.title}</option>)}</select></label>
            <label htmlFor="filter-sort">{t.sort}<select id="filter-sort" name="sort" aria-label={t.sort} defaultValue={value(params, 'sort')}><option value="">{t.sortRecommended}</option><option value="name">{t.sortName}</option></select></label>
            <PendingSubmit className="button button-outline button-small" pendingLabel={t.loadingProducts} pending={<><LoaderCircle size={15} className="animate-spin" />{t.loadingProducts}</>}>{t.applyFilters}</PendingSubmit><Link href={localeHref('/compare', locale)} className="text-link">{t.compareProducts} <ArrowUpRight size={15} /></Link>
          </div></details>
        </form>
        <div className="results-bar"><span>{t.productCount(result.length)}{term && ` · “${term}”`}</span>{hasFilters && <Link href={base} className="results-clear">{t.clearFilters}</Link>}</div>
        {activeFilters.length > 0 && <div className="active-filters" aria-label={locale === 'en' ? 'Selected filters' : '已选筛选条件'}>{activeFilters.map((filter) => <Link key={filter.label} className="filter-chip" href={filter.href} aria-label={`${locale === 'en' ? 'Remove' : '撤销'} ${filter.label}`}>{filter.label}<X size={13} aria-hidden="true" /></Link>)}</div>}
        {group && <section className="school-group-card"><h2>{group[locale].name}</h2><p>{group[locale].capability}</p>
          <div className="school-group-card__links">
            <Link className="text-link" href={schoolGroupInquiryHref(group, locale)}>{locale === 'en' ? 'Discuss configuration' : '咨询配置与接入'}</Link>
            <Link className="text-link" href={localeHref('/solutions/school-food-safety', locale) + '#school-group-' + group.key}>{locale === 'en' ? 'View school plan' : '返回校园方案'}</Link>
          </div></section>}
        {group && !result.length && !term && !category ? <p>{locale === 'en' ? 'Confirm model availability during consultation.' : '暂无可单独选购的公开型号，请按现场条件咨询配置。'}</p> : result.length ? <div className="product-grid">{result.slice((page - 1) * perPage, page * perPage).map(p => <ProductCard key={p.id} product={p} locale={locale} school={school} />)}</div> : <div className="empty-wrap"><Empty locale={locale} title={category && !term && !solution && !school ? t.emptyCategoryTitle : t.noMatchingProducts} text={category && !term && !solution && !school ? t.emptyCategoryHint : school || solution ? (locale === 'en' ? 'No products match this combination of filters. Remove the industry filter or choose another category.' : '当前筛选组合无匹配产品，请撤销行业筛选或选择其他分类。') : t.noMatchingProductsHint} />{hasFilters && <Button asChild variant="outline"><Link href={base}><RotateCcw size={15} />{t.clearFilters}</Link></Button>}{(school || solution) && <Link className="text-link" href={url(base, params, { solution: '', page: '' })}>{locale === 'en' ? 'Remove industry filter' : '撤销行业筛选'}</Link>}</div>}
        {totalPages > 1 && <nav className="pagination" aria-label={t.pagination}>{Array.from({ length: totalPages }, (_, i) => <Link key={i} href={url(base, params, { page: String(i + 1) })} aria-current={page === i + 1 ? 'page' : undefined}>{i + 1}</Link>)}</nav>}
  </>
}

function schoolInquiryHref(contactHref: string, locale: Locale) {
  const url = new URL(contactHref, 'https://local.invalid')
  url.searchParams.set('context', 'school')
  url.searchParams.set('subject', (url.searchParams.get('subject') || '').slice(0, 170) +
    (locale === 'en' ? ' | school kitchen use' : '｜校园食堂场景'))
  return url.pathname + url.search + url.hash
}

export async function ProductPage({ product: raw, locale = 'zh' }: { product: Product; locale?: Locale }) {
  const t = dict(locale)
  const en = locale === 'en'
  const p = localizeProduct(raw, locale)
  const catalogData = await getCatalog()
  const products = catalogData.products.map(item => localizeProduct(item, locale))
  const solutions = catalogData.solutions.map(item => localizeSolution(item, locale))
  const cases = catalogData.cases.map(item => localizeCase(item, locale))
  const related = sortCategoryProducts(
    products.filter(other => other.id !== p.id && matchesProductCategory(other, p.category)),
    p.category,
  ).slice(0, 3)
  const useCases = solutions.filter(s => relatedTo(p.solutions, s.id))
  const demoCases = casesForProduct(p, cases, 3)
  const { featureCards, scopeCards } = structureProductSections(p)
  const hasIntro = featureCards.length > 0 || scopeCards.length > 0
  const cover = productImageOf(p)
  const applications = (p.applications || []).filter(item => locale !== 'en' || !hasChineseCopy(item))
  const highlightTags = (p.features || [])
    .map(f => (typeof f === 'string' ? f : f.text).trim())
    .filter(txt => txt.length >= 5 && txt.length <= 28 && (locale !== 'en' || !hasChineseCopy(txt)))
    .slice(0, 4)
  const schoolKitchenUse = isSchoolCategoryProduct(raw)
  const missing = Number((p as { parametersMissing?: number }).parametersMissing || 0)
  const missingNote = missingTranslationNote(locale, missing)
  const contactHref = `${localeHref('/contact', locale)}?intent=product&mode=quote&subject=${encodeURIComponent(inquirySubject(p))}&from=${encodeURIComponent(localeHref(`/products/${p.slug}`, locale))}#inquiry-form`
  const specRequestHref = `${localeHref('/contact', locale)}?intent=product&mode=quote&subject=${encodeURIComponent((en ? 'Specification request: ' : '索取技术规格书：') + inquirySubject(p))}&from=${encodeURIComponent(localeHref(`/products/${p.slug}`, locale))}#inquiry-form`
  const schoolHref = schoolInquiryHref(contactHref, locale)
  const schoolSpecRequestHref = schoolInquiryHref(specRequestHref, locale)
  return <div className="product-detail-simple">
    <JsonLd data={productJsonLd(p, siteURL(), localeHref(`/products/${p.slug}`, locale))} />
    <section className="detail-top" id="overview"><div className="container">
      <Breadcrumbs locale={locale} items={[{ label: t.productsTitle, href: localeHref('/products', locale) }, { label: catName(p.category, locale), href: localeHref(`/products/category/${p.category}`, locale) }, { label: displayModel(p, locale) }]} />
      <div className="product-detail-grid">
        <div className="product-detail-image"><ProductCardImage src={cover} title={(locale === 'en' ? p.coverAltEn : p.coverAlt)?.trim() || p.title} placeholder={locale === 'en' ? 'Photo pending verification' : '设备实拍待核实'} priority sizes="(max-width:700px) 100vw, 50vw" /></div>
        <div className="detail-copy">
          <h1>{productName(p)}</h1>
          <span className="detail-model">{displayModel(p, locale)}</span>
          {locale === 'en' && hasChineseCopy(p) && <p className="translation-note">{t.localeNotice}</p>}
          <p className="detail-lead" lang={locale === 'en' && hasChineseCopy(p.description) ? 'zh-CN' : undefined}>{p.description}</p>
          {highlightTags.length > 0 && (
            <ul className="detail-feature-tags" aria-label={t.features}>
              {highlightTags.map((tag, idx) => <li key={idx}><Check size={15} aria-hidden="true" /><span>{tag}</span></li>)}
            </ul>
          )}
          <div className="button-row">
            <ProductInquiryLink contactHref={contactHref} schoolHref={schoolHref} askLabel={t.askProduct} />
            <Button asChild variant="outline"><Link href={localeHref(`/compare?product=${p.slug}`, locale)}>{t.compareSimilar} <Scale size={17} /></Link></Button>
            <Button asChild variant="outline"><a href="#cases">{t.productCases} <FolderOpen size={17} /></a></Button>
          </div>
          {applications.length ? <div className="detail-fit"><span>{locale === 'en' ? 'Typical use' : '适用场景'}</span><p>{applications.slice(0, 3).map(a => locale === 'en' ? a.text : a.text.split(/[：:]/).pop()?.split('、')[0]).join(locale === 'en' ? '; ' : '、')}</p></div> : <div className="detail-fit"><span>{locale === 'en' ? 'How to choose' : '选型建议'}</span><p>{locale === 'en' ? 'Review the published selection overview below or contact our engineers to confirm modules and configuration.' : '先确认使用场景与所需模块，可对照下方规格概览与实战案例，或咨询技术人员核对配置与交付范围。'}</p></div>}
          {(schoolKitchenUse || useCases.length > 0) && <div className="product-use-cases"><span>{t.relatedSolutions}</span>{schoolKitchenUse && <Link href={localeHref('/solutions/school-food-safety', locale)}>{locale === 'en' ? 'AI Smart School Canteen' : 'AI 阳光智慧食堂（校园食安）'}</Link>}{useCases.filter(s => industrySlugs.includes(s.slug)).map(s => <Link key={s.id} href={localeHref(`/solutions/${s.slug}`, locale)}>{s.title}</Link>)}</div>}
        </div>
      </div>
    </div></section>
    <ProductDetailNav
      navLabel={t.productNav}
      introLabel={hasIntro ? t.productIntro : undefined}
      parametersLabel={t.parameters}
      casesLabel={t.productCases}
      askLabel={t.askProduct}
      contactHref={contactHref}
      schoolHref={schoolHref}
    />
    {hasIntro && (
      <section className="section light-section" id="introduction"><div className="container">
        <h2 className="section-subtitle">{t.productIntroTitle}</h2>
        {featureCards.length > 0 && (
          <div className="product-intro-grid">
            {featureCards.map((card, i) => (
              <article key={i} className="product-intro-card">
                <div className="product-intro-card__head">
                  <span className="product-intro-card__num">{String(i + 1).padStart(2, '0')}</span>
                  <h3>{card.heading}</h3>
                </div>
                {card.items.length === 1 ? (
                  <p>{card.items[0]}</p>
                ) : (
                  <ul>
                    {card.items.map((item, j) => <li key={j}>{item}</li>)}
                  </ul>
                )}
              </article>
            ))}
          </div>
        )}
        {scopeCards.length > 0 && (
          <div className="product-scope-grid">
            {scopeCards.map((card, i) => (
              <article key={i} className="product-scope-card">
                <h3>{card.heading}</h3>
                <ul>
                  {card.items.map((item, j) => <li key={j}>{item}</li>)}
                </ul>
              </article>
            ))}
          </div>
        )}
      </div></section>
    )}
    <section className="section" id="parameters"><div className="container detail-content">
      <h2 className="section-subtitle">{t.parameters}</h2>
      <div className="table-wrap"><table><tbody>
        <tr><th scope="row">{t.modelLabel}</th><td>{p.model}</td></tr>
        <tr><th scope="row">{t.categoryLabel}</th><td>{catName(p.category, locale)}</td></tr>
        {p.principle && <tr><th scope="row">{t.principleLabel}</th><td>{p.principle}</td></tr>}
        {p.parameters?.map((v, i) => <tr key={v.id || i}><th scope="row">{v.label}</th><td>{v.value}</td></tr>)}
      </tbody></table></div>
      {missingNote && <p className="detail-note" data-missing-translations={missing}>{missingNote}</p>}
      <div className="spec-consult-banner">
        <div className="spec-consult-banner__copy">
          <strong>{t.specConsultTitle}</strong>
          <p>{t.specConsultDesc}</p>
        </div>
        <ProductContextLink contactHref={specRequestHref} schoolHref={schoolSpecRequestHref} className="button button-outline">
          {t.requestSpec} <ArrowUpRight size={16} />
        </ProductContextLink>
      </div>
    </div></section>
    <section className="section light-section" id="cases"><div className="container">
      <SectionHeading
        locale={locale}
        title={t.productCasesTitle}
        description={t.productCasesDesc}
        href={localeHref('/cases', locale)}
        linkText={t.allCasesLink}
      />
      <div className="product-case-grid">
        {demoCases.map(c => {
          const caseHref = localeHref(`/cases/${c.slug}`, locale)
          const kindLabel = c.kind === 'research'
            ? (en ? 'R&D Collaboration' : '科研合作示范')
            : (en ? 'Field Deployment' : '现场落地案例')
          return (
            <article key={c.id} className="product-case-card">
              <Link href={caseHref} className="product-case-card__media">
                <Image src={imageOf(c)} alt={c.title} fill sizes="(max-width: 760px) 100vw, 33vw" />
                <span className="product-case-card__badge">{kindLabel}</span>
              </Link>
              <div className="product-case-card__body">
                {c.location && <p className="product-case-card__loc"><MapPin size={13} aria-hidden="true" /><span>{c.location}</span></p>}
                <h3><Link href={caseHref}>{c.title}</Link></h3>
                <p className="product-case-card__desc">{c.description}</p>
                <Link className="text-link" href={caseHref}>{t.storyDetails} <ArrowRight size={16} /></Link>
              </div>
            </article>
          )
        })}
      </div>
      {related.length > 0 && (
        <div className="related-compare-flat">
          <div className="related-compare-flat__head">
            <h3>{t.relatedCompareTitle}</h3>
            <Link className="text-link" href={localeHref(`/compare?product=${p.slug}`, locale)}>{t.compareProducts} <ArrowUpRight size={16} /></Link>
          </div>
          <div className="product-grid">
            {related.map(product => (
              <div key={product.id} className="related-compare-card">
                <ProductCard product={product} locale={locale} />
                <div className="compare-bar">
                  <Link className="text-link" href={localeHref(`/compare?product=${p.slug}&product=${product.slug}`, locale)}>{t.compareInline} <Scale size={15} /></Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div></section>
  </div>
}

export async function ComparePage({ query, locale = 'zh' }: { query: Query; locale?: Locale }) {
  const t = dict(locale)
  const { products } = await getCatalog('compare')
  const ids = Array.isArray(query.product) ? query.product : query.product ? [query.product] : []
  const choices = products.map(raw => {
    const product = localizeProduct(raw, locale)
    const kind = productKindOf(product)
    const software = kind === 'software'
    return { id: product.id, slug: product.slug, title: product.title, model: modelOf(product), kind, displayModel: displayModel(product, locale), software, category: product.category, categoryLabel: catName(product.category, locale), description: product.description, image: productImageOf(product), principle: product.principle, parameters: software ? null : product.parameters, searchText: bilingualSearchText(raw, localizeProduct(raw, 'en')), forSchool: isSchoolCategoryProduct(raw) }
  })
  return <><PageHeading locale={locale} label="PRODUCT COMPARISON" title={t.compareTitle} description={t.compareDescription} /><section className="section"><div className="container"><ProductComparison key={`${locale}:${ids.join(',')}`} products={choices} initialSelection={ids} locale={locale} /></div></section></>
}
