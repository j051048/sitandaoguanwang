import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { imageOf } from '@/lib/catalog'
import { schoolFirst } from '@/lib/highlight-order'
import { industryMeta, industryMetaEn, industrySlugs } from '@/lib/constants'
import { localeHref, type Locale } from '@/lib/i18n'
import type { Case, HomeHighlight, Product, Solution } from '@/payload-types'
import { Button } from './ui/button'
import { ApplicationCarousel } from './application-carousel'

export const featuredHomeCaseSlug = 'xiamen-farm-records'

export function HomeHero({ locale }: { locale: Locale }) {
  const en = locale === 'en'
  return (
    <section className="hero compact-hero equipment-hero home-hero" aria-labelledby="home-title">
      <Image
        className="hero-image"
        src="/images/hero.webp"
        alt={en ? 'Intelligent analytical instruments and digital supervision systems' : '中合众智能检测装备与实验室分析系统'}
        fill
        preload
        sizes="(max-width: 800px) 100vw, 62vw"
      />
      <div className="hero-shade" />
      <div className="container hero-content">
        <h1 id="home-title">
          {en ? (
            <>
              Intelligent Testing
              <br />
              &amp; Digital Supervision
            </>
          ) : (
            <>
              智能检测装备与
              <br />
              行业数字监管
            </>
          )}
        </h1>
        <p className="hero-positioning">
          {en
            ? 'Field rapid testing, laboratory instruments and traceable workflows for food safety, public security, agriculture and industry.'
            : '面向食安、公检、农业与工业场景，提供现场快检、精密分析与数字监管平台。'}
        </p>
        <div className="button-row">
          <Button asChild>
            <Link href={localeHref('/products', locale)}>
              {en ? 'Browse products' : '浏览全部产品'} <ArrowRight size={18} />
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href={localeHref('/solutions', locale)}>
              {en ? 'Industry solutions' : '行业解决方案'} <ArrowUpRight size={18} />
            </Link>
          </Button>
        </div>
        <Link className="home-campus-spotlight" href={localeHref('/solutions/school-food-safety', locale)}>
          <span className="home-campus-spotlight__badge">{en ? 'FEATURED' : '重点专题'}</span>
          <span className="home-campus-spotlight__text">
            {en ? 'AI School Kitchen · Interactive Lunch Safety Record' : 'AI 阳光智慧食堂 · 一份午餐的食安档案'}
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
  if (item.linkType === 'custom' && item.customHref && /^\/(?![\/\\])/.test(item.customHref)) return item.customHref
  return localeHref('/solutions/school-food-safety', locale)
}

function HomeHighlightCard({ item, locale }: { item: HomeHighlight; locale: Locale }) {
  const en = locale === 'en'
  const src = imageOf(item, '')
  const solution = typeof item.solution === 'object' && item.solution ? item.solution as Solution : null
  const product = typeof item.product === 'object' && item.product ? item.product as Product : null
  const kicker = item.linkType === 'custom' ? (en ? 'Featured' : '专题') : item.linkType === 'product' ? (product?.title || (en ? 'Product' : '产品')) : item.linkType === 'solution' ? (solution?.title || (en ? 'Solution' : '解决方案')) : (en ? 'School food safety' : '校园食安')
  const cta = item.linkType === 'custom' ? (en ? 'Learn more' : '了解详情') : item.linkType === 'product' ? (en ? 'View product' : '查看产品') : item.linkType === 'solution' ? (en ? 'View solution' : '查看解决方案') : (en ? 'Explore the school platform' : '了解校园食安平台')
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

export function HomeApplications({ solutions, featuredCase, highlights = [], highlightsConfigured = false, locale }: {
  solutions: Solution[]
  featuredCase?: Case
  highlights?: HomeHighlight[]
  highlightsConfigured?: boolean
  locale: Locale
}) {
  const en = locale === 'en'
  const image = featuredCase && imageOf(featuredCase, '')
  const industries = industrySlugs.flatMap(slug => solutions.filter(solution => solution.slug === slug))
  const industryLabels = en ? industryMetaEn : industryMeta
  return (
    <section className="section home-applications" aria-labelledby="industries-title">
      <div className="container">
        <h2 id="industries-title">{en ? 'Testing and supervision in practice' : '从食堂到田间的应用实践'}</h2>
        <ApplicationCarousel en={en}>
        {highlightsConfigured ? (highlights.length ? schoolFirst(highlights, item => highlightHref(item, locale)).map(item => <HomeHighlightCard key={item.id} item={item} locale={locale} />) : <div className="home-case-empty">{en ? 'The homepage carousel is being updated. Please check back soon.' : '首页轮播内容正在更新，请稍后查看。'}</div>) : [
          <article key="school" className="home-case-feature">
            <figure className="home-case-image"><Image src="/images/school-oversight.webp" alt={en ? 'Illustration of a school control room with views of the dining hall and ingredient records' : '校园食安监管场景示意，工作台并列显示供餐现场与食材记录'} fill sizes="(max-width:760px) 100vw, (max-width:1350px) 55vw, 700px" /></figure>
            <div className="home-case-copy">
              <p className="home-case-location">{en ? 'School food safety · oversight illustration' : '校园食安 · 监管场景示意'}</p>
              <h3>{en ? 'Start with one school kitchen' : '从一间食堂开始'}</h3>
              <p>{en ? 'Run receiving, rapid testing and sample retention in one kitchen first. Review the roles and exceptions before expanding menus, purchasing or multi-school oversight.' : '先跑收货、快检和留样三条线，再由食安总监核对岗位与异常；跑顺后再扩展食谱、采购或多校监管。'}</p>
              <Link className="text-link" href={localeHref('/solutions/school-food-safety', locale) + '#workflow'}>{en ? 'See the rollout path' : '看落地路径'} <ArrowUpRight size={18} /></Link>
            </div>
          </article>,
          featuredCase && (
          <article key="case" className={image ? 'home-case-feature' : 'home-case-feature home-case-feature--text'}>
            {image && <figure className="home-case-image">
              <Image src={image} alt={image === '/images/case-xiamen-farm-record-training.webp' ? (en ? 'Training for food and farm product traceability in Xiamen' : '厦门农产品追溯培训现场') : (en ? 'Xiamen farm records case study' : featuredCase.title)} fill sizes="(max-width: 760px) 100vw, (max-width: 1350px) 55vw, 700px" />
            </figure>}
            <div className="home-case-copy">
              <p className="home-case-location">{en ? 'Xiamen, Fujian' : '福建厦门'}</p>
              <h3>{en ? 'Xiamen farm records platform' : '厦门农事记录平台'}</h3>
              <p>{en
                ? 'Farming records link production activities, input management, testing and traceability in one workflow.'
                : '以农事记录为起点，把生产作业、投入品管理和检测追溯连在一起。'}</p>
              <Link className="text-link" href={localeHref(`/cases/${featuredCase.slug}`, locale)}>
                {en ? 'Read the Xiamen case study' : '查看厦门案例'} <ArrowUpRight size={18} />
              </Link>
            </div>
          </article>
          ),
        ]}
        </ApplicationCarousel>
        <nav aria-label={en ? 'Solutions by application' : '按应用浏览方案'} className="home-industry-nav">
          <h3>{en ? 'Explore by application' : '按应用浏览方案'}</h3>
          <div className="industry-grid home-industry-links">
            <Link href={localeHref('/solutions/school-food-safety', locale)}><span>{en ? 'School food safety' : '校园食安解决方案'}</span><ArrowUpRight size={16} aria-hidden="true" /></Link>
            {industries.map(solution => (
              <Link key={solution.id} href={localeHref(`/solutions/${solution.slug}`, locale)}>
                <span>{industryLabels[solution.slug]?.title || solution.title}</span>
                <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            ))}
          </div>
        </nav>
      </div>
    </section>
  )
}
