import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, ArrowUpRight, Download, FileText } from 'lucide-react'
import { imageOf, productCardImageOf } from '@/lib/catalog'
import { industryMeta, industryMetaEn, industrySlugs } from '@/lib/constants'
import { localeHref, type Locale } from '@/lib/i18n'
import { homePageDefaults, type HomePageContent } from '@/content/page-content'
import type { HomeHighlight, Product, Solution } from '@/payload-types'
import { targetDocuments } from '@/lib/sitandao'
import { Button } from './ui/button'
import { ApplicationCarousel } from './application-carousel'
import { SolutionIcon } from './site'
import { GlassTelemetry } from './glass-telemetry'
import { MotionStagger } from './motion-reveal'
import { localizeProduct, localizeSolution } from '@/lib/content-i18n'
import { enText } from '@/lib/english-ui'

function contentHref(href: string | null | undefined, locale: Locale, fallback: string) {
  const target = href || fallback
  return /^(?:https?:|mailto:|tel:|#)/.test(target) ? target : localeHref(target, locale)
}

export function HomeHero({ locale, content = homePageDefaults }: { locale: Locale; content?: HomePageContent }) {
  const en = locale === 'en'
  const title = (en ? content.heroTitleEn : content.heroTitleZh).split('\n')
  return (
    <section className="hero compact-hero equipment-hero home-hero" aria-labelledby="home-title">
      <Image
        className="hero-image"
        src={content.heroImage}
        alt={en ? content.heroImageAltEn : content.heroImageAltZh}
        fill
        preload
        sizes="(max-width: 800px) 100vw, 62vw"
      />
      <div className="hero-shade" />
      <div className="container hero-content">
        <div className="hero-copy">
        <p className="hero-trust-pill">
          <i aria-hidden="true" />
          <span>{en ? content.heroTrustEn : content.heroTrustZh}</span>
        </p>
        <h1 id="home-title">
          {title.map((line, index) => (
            <span key={`${line}-${index}`}>{index > 0 && <br />}{line}</span>
          ))}
        </h1>
        <p className="hero-positioning">
          {en ? content.heroDescriptionEn : content.heroDescriptionZh}
        </p>
        <div className="button-row">
          <Button asChild>
            <Link href={contentHref(content.heroPrimaryHref, locale, '/products')}>
              {en ? content.heroPrimaryLabelEn : content.heroPrimaryLabelZh} <ArrowRight size={18} />
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href={contentHref(content.heroSecondaryHref, locale, '/solutions')}>
              {en ? content.heroSecondaryLabelEn : content.heroSecondaryLabelZh} <ArrowUpRight size={18} />
            </Link>
          </Button>
        </div>
        <Link className="home-campus-spotlight" href={contentHref(content.heroSpotlightHref, locale, '/solutions/338')}>
          <span className="home-campus-spotlight__badge">{en ? content.heroSpotlightLabelEn : content.heroSpotlightLabelZh}</span>
          <span className="home-campus-spotlight__text">
            {en ? content.heroSpotlightTextEn : content.heroSpotlightTextZh}
          </span>
          <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
        </div>
        <GlassTelemetry locale={locale} />
      </div>
    </section>
  )
}

export function HomeFlagship({ product, locale }: { product: Product; locale: Locale }) {
  const en = locale === 'en'
  const localizedProduct = localizeProduct(product, locale)
  const document = targetDocuments.find(item => item.slug === 'isea-nutrient-analyzer')
  const points = en
    ? ['5 nutrient parameters in one run', 'Underway and laboratory use', 'Automatic filtration and QC']
    : ['5 项营养盐参数同步检测', '走航与实验室双场景', '自动过滤与质控']
  return (
    <section className="section home-flagship" aria-labelledby="home-flagship-title">
      <div className="container">
        <div className="home-flagship__card">
          <div className="home-flagship__copy">
            <MotionStagger className="home-flagship__reveal">
            <p className="home-flagship__eyebrow">
              <span className="home-flagship__badge">{en ? 'FLAGSHIP PRODUCT' : '重点产品'}</span>
              <span className="home-flagship__model">iSEA · STD 900</span>
            </p>
            <h2 id="home-flagship-title"><span>{localizedProduct.title}</span></h2>
            <p className="home-flagship__lead">
              {en
                ? 'iSEA STD 900 measures five seawater nutrient parameters simultaneously for research vessels, coastal and estuary underway monitoring, and laboratory analysis.'
                : localizedProduct.description}
            </p>
            <ul className="home-flagship__points">
              {points.map(point => <li key={point}>{point}</li>)}
            </ul>
            <div className="home-flagship__actions">
              <Button asChild>
                <Link href={localeHref(`/products/${localizedProduct.slug}`, locale)}>
                  {en ? 'View product details' : '查看产品详情'} <ArrowRight size={17} />
                </Link>
              </Button>
              {document && (
                <Button variant="outline" asChild>
                  <a href={document.file} download>
                    {en ? 'Download brochure' : '下载产品资料'} <Download size={17} />
                  </a>
                </Button>
              )}
            </div>
            {document && (
              <p className="home-flagship__meta">
                <FileText size={14} aria-hidden="true" />
                <span>{en ? 'Product brochure · DOCX document' : `产品资料 · ${document.fileLabel} · DOCX`}</span>
              </p>
            )}
            </MotionStagger>
          </div>
          <figure className="home-flagship__media">
            <Image
              src={productCardImageOf(localizedProduct)}
              alt={localizedProduct.title}
              fill
              sizes="(max-width: 900px) 100vw, 46vw"
            />
          </figure>
        </div>
      </div>
    </section>
  )
}

function highlightHref(item: HomeHighlight, locale: Locale) {
  const solution = typeof item.solution === 'object' && item.solution ? item.solution as Solution : null
  const product = typeof item.product === 'object' && item.product ? item.product as Product : null
  if (item.linkType === 'solution' && solution?.slug) return localeHref(`/solutions/${solution.slug}`, locale)
  if (item.linkType === 'product' && product?.slug) return localeHref(`/products/${product.slug}`, locale)
  if (item.linkType === 'product') return localeHref('/products', locale)
  if (item.linkType === 'solution') return localeHref('/solutions', locale)
  if (item.linkType === 'custom' && item.customHref && /^\/(?![/\\])/.test(item.customHref)) return localeHref(item.customHref, locale)
  return localeHref('/solutions', locale)
}

function customKicker(href: string | null | undefined, en: boolean) {
  if (!href) return en ? 'Featured' : '推荐'
  if (href.startsWith('/products/category/')) return en ? 'Product family' : '产品系列'
  if (href.startsWith('/products')) return en ? 'Product' : '产品'
  if (href.startsWith('/solutions')) return en ? 'Solution' : '解决方案'
  return en ? 'Featured' : '推荐'
}

function HomeHighlightCard({ item, locale }: { item: HomeHighlight; locale: Locale }) {
  const en = locale === 'en'
  const src = imageOf(item, '')
  const rawSolution = typeof item.solution === 'object' && item.solution ? item.solution as Solution : null
  const rawProduct = typeof item.product === 'object' && item.product ? item.product as Product : null
  const solution = rawSolution ? localizeSolution(rawSolution, locale) : null
  const product = rawProduct ? localizeProduct(rawProduct, locale) : null
  const title = en ? enText(item.title) : item.title
  const description = en ? enText(item.description) : item.description
  const imageAlt = en ? enText(item.imageAlt || item.title) : (item.imageAlt || item.title)
  const kicker = item.linkType === 'custom'
    ? customKicker(item.customHref, en)
    : item.linkType === 'product'
      ? (product?.title || (en ? 'Product' : '产品'))
      : item.linkType === 'solution'
        ? (solution?.title || (en ? 'Solution' : '解决方案'))
        : (en ? 'Featured' : '专题')
  const cta = item.linkType === 'custom'
    ? (en ? 'Learn more' : '了解详情')
    : item.linkType === 'product'
      ? (en ? 'View product' : '查看产品')
      : item.linkType === 'solution'
        ? (en ? 'View solution' : '查看解决方案')
        : (en ? 'Learn more' : '了解详情')
  return <article className="home-case-feature">
    {src ? <figure className="home-case-image"><Image src={src} alt={imageAlt} fill sizes="(max-width:760px) 100vw, (max-width:1350px) 55vw, 700px" /></figure> : null}
    <div className="home-case-copy">
      <p className="home-case-location">{kicker}</p>
      <h3>{title}</h3>
      <p>{description}</p>
      <Link className="text-link" href={highlightHref(item, locale)}>{cta} <ArrowUpRight size={18} /></Link>
    </div>
  </article>
}

export function HomeApplications({ highlights = [], locale, content = homePageDefaults }: {
  highlights?: HomeHighlight[]
  locale: Locale
  content?: HomePageContent
}) {
  const en = locale === 'en'
  const industryLabels = en ? industryMetaEn : industryMeta
  return (
    <section className="section home-applications" aria-labelledby="industries-title">
      <div className="container">
        <h2 id="industries-title">{en ? content.applicationsTitleEn : content.applicationsTitleZh}</h2>
        <ApplicationCarousel en={en}>
          {highlights.length
            ? highlights.map(item => <HomeHighlightCard key={item.id} item={item} locale={locale} />)
            : <div className="home-case-empty">{en ? content.applicationsEmptyEn : content.applicationsEmptyZh}</div>}
        </ApplicationCarousel>
        <nav aria-label={en ? 'Solutions by application' : '按应用浏览方案'} className="home-industry-nav">
          <h3>{en ? content.applicationsBrowseHeadingEn : content.applicationsBrowseHeadingZh}</h3>
          <MotionStagger className="industry-grid home-industry-links">
            {industrySlugs.map(slug => {
              const meta = industryLabels[slug]
              return (
                <Link key={slug} href={localeHref(`/solutions#${slug}`, locale)} className="home-industry-card">
                  <span className="home-industry-card__icon"><SolutionIcon name={industryMeta[slug]?.icon} size={23} /></span>
                  <span className="home-industry-card__tag">{meta?.tag || slug}</span>
                  <strong className="home-industry-card__title">{meta?.title || slug}</strong>
                  <span className="home-industry-card__desc">{meta?.description}</span>
                  <ArrowUpRight className="home-industry-card__arrow" size={18} aria-hidden="true" />
                </Link>
              )
            })}
          </MotionStagger>
        </nav>
      </div>
    </section>
  )
}
