import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { imageOf } from '@/lib/catalog'
import { industryMeta, industryMetaEn, industrySlugs } from '@/lib/constants'
import { localeHref, type Locale } from '@/lib/i18n'
import { homePageDefaults, type HomePageContent } from '@/content/page-content'
import type { HomeHighlight, Product, Solution } from '@/payload-types'
import { Button } from './ui/button'
import { ApplicationCarousel } from './application-carousel'
import { SolutionIcon } from './site'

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
  const solution = typeof item.solution === 'object' && item.solution ? item.solution as Solution : null
  const product = typeof item.product === 'object' && item.product ? item.product as Product : null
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
    {src ? <figure className="home-case-image"><Image src={src} alt={item.imageAlt || item.title} fill sizes="(max-width:760px) 100vw, (max-width:1350px) 55vw, 700px" /></figure> : null}
    <div className="home-case-copy">
      <p className="home-case-location">{kicker}</p>
      <h3>{item.title}</h3>
      <p>{item.description}</p>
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
          <div className="industry-grid home-industry-links">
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
          </div>
        </nav>
      </div>
    </section>
  )
}
