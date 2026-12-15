import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { imageOf } from '@/lib/catalog'
import { industryMeta, industryMetaEn, industrySlugs } from '@/lib/constants'
import { localeHref, type Locale } from '@/lib/i18n'
import type { HomeHighlight, Product, Solution } from '@/payload-types'
import { Button } from './ui/button'
import { ApplicationCarousel } from './application-carousel'

export function HomeHero({ locale }: { locale: Locale }) {
  const en = locale === 'en'
  return (
    <section className="hero compact-hero equipment-hero home-hero" aria-labelledby="home-title">
      <Image
        className="hero-image"
        src="/spaq/brand/hero-buoy.webp"
        alt={en ? 'An environmental monitoring buoy in coastal waters' : '近岸海域中的海洋生态监测浮标'}
        fill
        preload
        sizes="(max-width: 800px) 100vw, 62vw"
      />
      <div className="hero-shade" />
      <div className="container hero-content">
        <h1 id="home-title">
          {en ? (
            <>
              Clearer waters.
              <br />
              Bluer seas. Safer food.
            </>
          ) : (
            <>
              让中国的水更清
              <br />
              海更蓝、食品更安全
            </>
          )}
        </h1>
        <p className="hero-positioning">
          {en
            ? 'In-situ and underway water-quality instruments, ecological monitoring buoys and food-safety testing solutions.'
            : '海洋生态监测、水环境在线监测与食品安全检测仪器及整体解决方案。'}
        </p>
        <div className="button-row">
          <Button asChild>
            <Link href={localeHref('/products', locale)}>
              {en ? 'Browse products' : '浏览全部产品'} <ArrowRight size={18} />
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href={localeHref('/solutions', locale)}>
              {en ? 'Explore solutions' : '查看解决方案'} <ArrowUpRight size={18} />
            </Link>
          </Button>
        </div>
        <Link className="home-campus-spotlight" href={localeHref('/solutions/338', locale)}>
          <span className="home-campus-spotlight__badge">{en ? 'FEATURED' : '重点专题'}</span>
          <span className="home-campus-spotlight__text">
            {en ? 'Marine ecological early-warning monitoring buoy' : '海洋生态预警监测浮标'}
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

export function HomeApplications({ highlights = [], locale }: {
  highlights?: HomeHighlight[]
  locale: Locale
}) {
  const en = locale === 'en'
  const industryLabels = en ? industryMetaEn : industryMeta
  return (
    <section className="section home-applications" aria-labelledby="industries-title">
      <div className="container">
        <h2 id="industries-title">{en ? 'Monitoring and testing in practice' : '从海洋到餐桌的监测与检测'}</h2>
        <ApplicationCarousel en={en}>
          {highlights.length
            ? highlights.map(item => <HomeHighlightCard key={item.id} item={item} locale={locale} />)
            : <div className="home-case-empty">{en ? 'The homepage carousel is being updated. Please check back soon.' : '首页推荐内容正在更新，请稍后查看。'}</div>}
        </ApplicationCarousel>
        <nav aria-label={en ? 'Solutions by application' : '按应用浏览方案'} className="home-industry-nav">
          <h3>{en ? 'Explore by application' : '按应用浏览方案'}</h3>
          <div className="industry-grid home-industry-links">
            {industrySlugs.map(slug => (
              <Link key={slug} href={localeHref(`/solutions#${slug}`, locale)}>
                <span>{industryLabels[slug]?.title || slug}</span>
                <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            ))}
          </div>
        </nav>
      </div>
    </section>
  )
}
