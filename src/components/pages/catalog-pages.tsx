import Image from 'next/image'
import Link from 'next/link'
import { Suspense } from 'react'
import { ArrowRight, ArrowUpRight, ChevronDown, LoaderCircle, MapPin, RotateCcw, Scale, Search, SlidersHorizontal, X } from 'lucide-react'
import { getCatalog, imageOf, productImageOf } from '@/lib/catalog'
import { categories, siteURL } from '@/lib/constants'
import { dict, localeHref, type Locale } from '@/lib/i18n'
import { localizeCase, localizeProduct, localizeSolution } from '@/lib/content-i18n'
import { flagshipProductSlug, productName, recommendedProductOrder } from '@/lib/product-presentation'
import { modelOf, productKindOf } from '@/lib/product-kind'
import { bilingualSearchText, matchesSearch } from '@/lib/bilingual-search'
import { inquirySubject } from '@/lib/inquiry-subject'
import { ProductCardImage } from '../product-card-image'
import { JsonLd } from '../json-ld'
import { productJsonLd } from '@/lib/structured-data'
import { missingTranslationNote } from '@/lib/seo-fields'
import { englishPrice } from '@/lib/english-ui'
import { ProductComparison } from '../product-comparison'
import '../product-tools.css'
import { Breadcrumbs, Empty, PageHeading, ProductCard, SectionHeading } from '../site'
import { PendingSubmit } from '../pending-submit'
import { ProductDetailNav, ProductInquiryLink } from '../product-detail-nav'
import { Button } from '../ui/button'
import { RichContent, uniqueGalleryImages } from '../rich-content'
import { CatalogTabs } from '../catalog-tabs'
import { PerformanceChart } from '../performance-chart'
import { extractNutrientPerformance } from '@/lib/nutrient-performance'
import type { Product } from '@/payload-types'
import type { SitandaoCase, SitandaoProduct, SitandaoSolution } from '@/lib/sitandao'

export type Query = Record<string, string | string[] | undefined>
export const value = (q: Query, key: string) => typeof q[key] === 'string' ? q[key] as string : ''

function url(base: string, q: Query, changes: Record<string, string>) {
  const params = new URLSearchParams()
  for (const [key, val] of Object.entries(q)) if (typeof val === 'string' && val) params.set(key, val)
  for (const [key, val] of Object.entries(changes)) {
    if (val) params.set(key, val)
    else params.delete(key)
  }
  return `${base}?${params}`
}

function catName(slug: string, locale: Locale) {
  const found = categories.find(category => category.slug === slug)
  return (locale === 'en' ? found?.nameEn : found?.name) || slug
}

function relationIds(relations?: (number | { id: number })[] | null) {
  return (relations || []).map(relation => typeof relation === 'number' ? relation : relation.id)
}

export async function ProductsPage({ category, query, locale = 'zh' }: { category?: string; query: Promise<Query>; locale?: Locale }) {
  const t = dict(locale)
  const catalog = await getCatalog()
  const products = catalog.products.map(raw => ({
    ...localizeProduct(raw, locale),
    searchText: bilingualSearchText(raw, localizeProduct(raw, 'en')),
  }))
  const selectedCategory = categories.find(item => item.slug === category)
  const visibleCategories = categories.filter(item => products.some(product => String(product.category) === item.slug))
  const base = localeHref(category ? `/products/category/${category}` : '/products', locale)
  const categoryLabel = selectedCategory ? catName(selectedCategory.slug, locale) : ''
  const categoryDescription = selectedCategory ? (locale === 'en' ? selectedCategory.descriptionEn : selectedCategory.description) : t.productsDescription
  const initialProducts = products
    .filter(product => !category || product.category === category)
    .sort(recommendedProductOrder)
    .slice(0, 9)
  const benchItems = !category
    ? products.filter(product => product.featured || product.slug === flagshipProductSlug).sort(recommendedProductOrder).slice(0, 3)
    : []

  return <>
    <PageHeading
      locale={locale}
      title={selectedCategory ? categoryLabel : t.productsTitle}
      description={categoryDescription}
      crumbs={category ? [{ label: t.productsTitle, href: localeHref('/products', locale) }, { label: categoryLabel }] : undefined}
      aside={benchItems.length === 3 ? (
        <div className="catalog-bench" aria-label={locale === 'en' ? 'Featured instruments' : '代表检测装备'}>
          {benchItems.map(item => (
            <Link key={item.slug} href={localeHref(`/products/${item.slug}`, locale)} className="catalog-bench__item">
              <Image src={productImageOf(item)} alt={item.title} width={260} height={220} priority sizes="(max-width: 760px) 28vw, 180px" />
              <span>{catName(item.category, locale)}</span>
            </Link>
          ))}
        </div>
      ) : undefined}
    />
    <CatalogTabs active="products" locale={locale} />
    <section className="section catalog-section"><div className="container filter-layout">
      <aside className="filter-sidebar"><h2>{t.categories}</h2><div className="category-scroll-wrapper"><nav className="category-list" aria-label={t.categories}>
        <Link href={localeHref('/products', locale)} className={!category ? 'active' : ''} aria-current={!category ? 'page' : undefined}>{t.allProducts} <span>{products.length}</span></Link>
        {visibleCategories.map(item => <Link key={item.slug} href={localeHref(`/products/category/${item.slug}`, locale)} className={category === item.slug ? 'active' : ''} aria-current={category === item.slug ? 'page' : undefined}>{locale === 'en' ? item.nameEn : item.name}<span>{products.filter(product => String(product.category) === item.slug).length}</span></Link>)}
      </nav></div></aside>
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
          <CatalogResults base={base} category={category} query={query} products={products} locale={locale} />
        </Suspense>
      </div>
    </div></section>
  </>
}

async function CatalogResults({ base, category, query, products, locale }: { base: string; category?: string; query: Promise<Query>; products: (Product & { searchText: string })[]; locale: Locale }) {
  const t = dict(locale)
  const params = await query
  const term = value(params, 'q').trim().slice(0, 100)
  const sortValue = value(params, 'sort')
  const hasFilters = Boolean(term || sortValue)
  const candidates = products.filter(product => !category || product.category === category)
  let result = candidates.filter(product => matchesSearch(product.searchText, term))
  if (sortValue === 'name') result = [...result].sort((a, b) => a.title.localeCompare(b.title, locale === 'en' ? 'en' : 'zh-CN'))
  else result = [...result].sort(recommendedProductOrder)
  const perPage = 9
  const totalPages = Math.max(1, Math.ceil(result.length / perPage))
  const page = Math.min(totalPages, Math.max(1, Number.parseInt(value(params, 'page')) || 1))
  const activeFilters: { label: string; href: string }[] = []
  if (category) activeFilters.push({ label: `${locale === 'en' ? 'Category' : '分类'}：${catName(category, locale)}`, href: url(localeHref('/products', locale), params, { page: '' }) })
  if (term) activeFilters.push({ label: `${locale === 'en' ? 'Search' : '搜索'}：“${term}”`, href: url(base, params, { q: '', page: '' }) })
  if (sortValue) activeFilters.push({ label: `${t.sort}：${sortValue === 'name' ? t.sortName : t.sortRecommended}`, href: url(base, params, { sort: '', page: '' }) })

  return <>
    <form action={base} className="catalog-search">
      <div className="catalog-search-row">
        <div className="search-input"><Search size={18} /><input name="q" defaultValue={term} aria-label={t.productSearchAria} placeholder={t.productSearchPlaceholder} maxLength={100} /></div>
        <PendingSubmit className="button button-primary button-icon" ariaLabel={t.productSearchButton} pendingLabel={t.loadingProducts} pending={<LoaderCircle size={18} className="animate-spin" />}><Search size={19} /></PendingSubmit>
        {(hasFilters || category) && <Link href={langBase(locale)} className="icon-button" title={t.clearFiltersTitle} aria-label={t.clearFiltersTitle}><RotateCcw size={18} /></Link>}
      </div>
      <details className="advanced-filters" open={Boolean(sortValue)}>
        <summary><SlidersHorizontal size={16} />{t.moreFilters}<ChevronDown size={15} /></summary>
        <div className="advanced-filter-fields">
          <label htmlFor="filter-sort">{t.sort}<select id="filter-sort" name="sort" aria-label={t.sort} defaultValue={sortValue}><option value="">{t.sortRecommended}</option><option value="name">{t.sortName}</option></select></label>
          <PendingSubmit className="button button-outline button-small" pendingLabel={t.loadingProducts} pending={<><LoaderCircle size={15} className="animate-spin" />{t.loadingProducts}</>}>{t.applyFilters}</PendingSubmit>
          <Link href={localeHref('/compare', locale)} className="text-link">{t.compareProducts} <ArrowUpRight size={15} /></Link>
        </div>
      </details>
    </form>
    <div className="results-bar"><span>{t.productCount(result.length)}{term && ` · “${term}”`}</span>{hasFilters && <Link href={base} className="results-clear">{t.clearFilters}</Link>}</div>
    {activeFilters.length > 0 && <div className="active-filters" aria-label={locale === 'en' ? 'Selected filters' : '已选筛选条件'}>{activeFilters.map(filter => <Link key={filter.label} className="filter-chip" href={filter.href} aria-label={`${locale === 'en' ? 'Remove' : '撤销'} ${filter.label}`}>{filter.label}<X size={13} aria-hidden="true" /></Link>)}</div>}
    {result.length ? <div className="product-grid">{result.slice((page - 1) * perPage, page * perPage).map(product => <ProductCard key={product.id} product={product} locale={locale} />)}</div> : <div className="empty-wrap"><Empty locale={locale} title={category && !term ? t.emptyCategoryTitle : t.noMatchingProducts} text={category && !term ? t.emptyCategoryHint : t.noMatchingProductsHint} />{hasFilters && <Button asChild variant="outline"><Link href={base}><RotateCcw size={15} />{t.clearFilters}</Link></Button>}</div>}
    {totalPages > 1 && <nav className="pagination" aria-label={t.pagination}>{Array.from({ length: totalPages }, (_, index) => <Link key={index} href={url(base, params, { page: String(index + 1) })} aria-current={page === index + 1 ? 'page' : undefined}>{index + 1}</Link>)}</nav>}
  </>
}

function langBase(locale: Locale) {
  return localeHref('/products', locale)
}

export async function ProductPage({ product: raw, locale = 'zh' }: { product: Product; locale?: Locale }) {
  const t = dict(locale)
  const en = locale === 'en'
  const p = localizeProduct(raw, locale) as unknown as SitandaoProduct
  const catalogData = await getCatalog()
  const products = catalogData.products.map(item => localizeProduct(item, locale))
  const solutions = catalogData.solutions.map(item => localizeSolution(item, locale)) as unknown as SitandaoSolution[]
  const cases = catalogData.cases.map(item => localizeCase(item, locale)) as unknown as SitandaoCase[]
  const related = products
    .filter(other => other.id !== p.id && other.category === p.category)
    .sort(recommendedProductOrder)
    .slice(0, 3)
  const solutionIds = relationIds(p.solutions)
  const relatedSolutions = solutions.filter(solution => solutionIds.includes(solution.id)).slice(0, 3)
  const relatedCases = cases.filter(item => relationIds(item.solutions).some(id => solutionIds.includes(id))).slice(0, 3)
  const gallery = uniqueGalleryImages(p.gallery, p.contentHtml)
  const performanceRows = extractNutrientPerformance(p.contentHtml)
  const cover = productImageOf(p)
  const contactHref = `${localeHref('/contact', locale)}?intent=product&mode=quote&subject=${encodeURIComponent(inquirySubject(p))}&from=${encodeURIComponent(localeHref(`/products/${p.slug}`, locale))}#inquiry-form`
  const specRequestHref = `${localeHref('/contact', locale)}?intent=product&mode=quote&subject=${encodeURIComponent((en ? 'Product information request: ' : '索取产品资料：') + p.title)}&from=${encodeURIComponent(localeHref(`/products/${p.slug}`, locale))}#inquiry-form`
  const categoryLabel = p.categoryLabel || catName(p.category, locale)
  const detailsLabel = en ? 'Product details' : '产品详情'
  const translationNote = missingTranslationNote(locale, Number((p as { parametersMissing?: number }).parametersMissing || 0))

  return <div className="product-detail-simple">
    <JsonLd data={productJsonLd(p as unknown as Product, siteURL(), localeHref(`/products/${p.slug}`, locale))} />
    <section className="detail-top" id="overview"><div className="container">
      <Breadcrumbs locale={locale} items={[{ label: t.productsTitle, href: localeHref('/products', locale) }, { label: categoryLabel, href: localeHref(`/products/category/${p.category}`, locale) }, { label: p.title }]} />
      <CatalogTabs active="products" locale={locale} inline />
      <div className="product-detail-grid">
        <div className="product-detail-image"><ProductCardImage src={cover} title={((en ? p.coverAltEn : p.coverAlt)?.trim()) || p.title} placeholder={en ? 'Photo pending verification' : '设备实拍待核实'} priority sizes="(max-width:700px) 100vw, 50vw" /></div>
        <div className="detail-copy">
          <h1>{productName(p)}</h1>
          <span className="detail-model">{categoryLabel}</span>
          {p.price && <span className="detail-price">{en ? englishPrice(p.price) : p.price}</span>}
          <p className="detail-lead">{p.description}</p>
          <div className="button-row">
            <ProductInquiryLink contactHref={contactHref} askLabel={t.askProduct} />
            <Button asChild variant="outline"><Link href={localeHref(`/compare?product=${p.slug}`, locale)}>{t.compareSimilar} <Scale size={17} /></Link></Button>
            <Button asChild variant="outline"><a href="#cases">{t.productCases} </a></Button>
          </div>
          <div className="detail-fit"><span>{en ? 'Typical use' : '适用场景'}</span><p>{categoryLabel}{p.subcategory ? ` · ${p.subcategory.label}` : ''}</p></div>
          {relatedSolutions.length > 0 && <div className="product-use-cases"><span>{t.relatedSolutions}</span>{relatedSolutions.map(solution => <Link key={solution.id} href={localeHref(`/solutions/${solution.slug}`, locale)}>{solution.title}</Link>)}</div>}
        </div>
      </div>
    </div></section>
    <ProductDetailNav
      navLabel={t.productNav}
      introLabel={p.introHtml ? t.productIntro : undefined}
      parametersLabel={detailsLabel}
      casesLabel={t.productCases}
      askLabel={t.askProduct}
      contactHref={contactHref}
    />
    {p.introHtml && <section className="section light-section" id="introduction"><div className="container detail-content">
      <h2 className="section-subtitle">{t.productIntro}</h2>
      <RichContent html={p.introHtml} lang={en ? 'en' : 'zh-CN'} />
    </div></section>}
    <section className="section" id="parameters"><div className="container detail-content">
      <h2 className="section-subtitle">{detailsLabel}</h2>
      {performanceRows.length >= 3 && <PerformanceChart rows={performanceRows} locale={locale} />}
      <RichContent html={p.contentHtml} lang={en ? 'en' : 'zh-CN'} />
      {translationNote && <p className="sd-source-note" role="note">{translationNote}</p>}
      {gallery.length > 0 && <div className="sd-gallery">{gallery.map((image, index) => <figure key={`${image.src}-${index}`}><img src={image.src} alt={image.label || (en ? `${p.title} product image` : `${p.title} 产品图片`)} loading="lazy" decoding="async" />{image.label && <figcaption>{image.label}</figcaption>}</figure>)}</div>}
      {p.sourceUrl && <p className="sd-source-note">{en ? 'Source: ' : '资料来源：'}<a href={p.sourceUrl} target="_blank" rel="noreferrer">{en ? 'official website' : '公司官网'}</a></p>}
      <div className="spec-consult-banner">
        <div className="spec-consult-banner__copy">
          <strong>{t.specConsultTitle}</strong>
          <p>{t.specConsultDesc}</p>
        </div>
        <Button asChild variant="outline"><Link href={specRequestHref}>{t.requestSpec} <ArrowUpRight size={16} /></Link></Button>
      </div>
    </div></section>
    <section className="section light-section" id="cases"><div className="container">
      <SectionHeading locale={locale} title={t.productCasesTitle} description={t.productCasesDesc} href={localeHref('/cases', locale)} linkText={t.allCasesLink} />
      <div className="product-case-grid">
        {relatedCases.map(item => {
          const caseHref = localeHref(`/cases/${item.slug}`, locale)
          return <article key={item.id} className="product-case-card">
            <Link href={caseHref} className="product-case-card__media">
              <Image src={imageOf(item)} alt={item.title} fill sizes="(max-width: 760px) 100vw, 33vw" />
              <span className="product-case-card__badge">{item.group || (en ? 'Project' : '典型案例')}</span>
            </Link>
            <div className="product-case-card__body">
              <p className="product-case-card__loc"><MapPin size={13} aria-hidden="true" /><span>{item.location}</span></p>
              <h3><Link href={caseHref}>{item.title}</Link></h3>
              <p className="product-case-card__desc">{item.description}</p>
              <Link className="text-link" href={caseHref}>{t.storyDetails} <ArrowRight size={16} /></Link>
            </div>
          </article>
        })}
      </div>
      {related.length > 0 && <div className="related-compare-flat">
        <div className="related-compare-flat__head">
          <h3>{t.relatedCompareTitle}</h3>
          <Link className="text-link" href={localeHref(`/compare?product=${p.slug}`, locale)}>{t.compareProducts} <ArrowUpRight size={16} /></Link>
        </div>
        <div className="product-grid">{related.map(product => <ProductCard key={product.id} product={product} locale={locale} />)}</div>
      </div>}
    </div></section>
    <div className="product-mobile-cta-bar" role="region" aria-label={en ? 'Product actions' : '产品快捷操作'}>
      <Link className="button button-outline" href={localeHref(`/compare?product=${p.slug}`, locale)}>
        <Scale size={17} aria-hidden="true" />{en ? 'Compare' : '同类对比'}
      </Link>
      <Link className="button button-primary" href={contactHref}>
        {en ? 'Ask about this product' : '咨询该产品 / 索取资料'} <ArrowUpRight size={17} aria-hidden="true" />
      </Link>
    </div>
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
    const label = catName(String(product.category), locale)
    return {
      id: product.id,
      slug: product.slug,
      title: product.title,
      model: modelOf(product),
      kind,
      displayModel: product.model || label,
      software,
      category: String(product.category),
      categoryLabel: label,
      description: product.description,
      image: productImageOf(product),
      principle: product.principle,
      parameters: software ? null : product.parameters,
      searchText: bilingualSearchText(raw, localizeProduct(raw, 'en')),
    }
  })
  return <><PageHeading locale={locale} title={t.compareTitle} description={t.compareDescription} /><section className="section"><div className="container"><ProductComparison key={`${locale}:${ids.join(',')}`} products={choices} initialSelection={ids} locale={locale} /></div></section></>
}
