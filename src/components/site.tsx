import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight, ArrowUpRight, Check, ChevronRight, ShieldCheck, ScanLine, Sprout, Activity, FlaskConical, Workflow, Apple, Factory, Microscope, Code, Shield, UtensilsCrossed } from 'lucide-react'
import { Button } from './ui/button'
import { categories } from '@/lib/constants'
import { imageOf, productCardImageOf } from '@/lib/catalog'
import { ProductCardImage } from './product-card-image'
import { CompareToggle } from './compare-basket'
import { productName, productPurpose } from '@/lib/product-presentation'
import { displayModel } from '@/lib/product-kind'
import { dict, localeHref, type Locale } from '@/lib/i18n'
import { localizeProduct } from '@/lib/content-i18n'
import { hasChineseCopy } from '@/lib/bilingual-search'

export const icons = {
  ShieldCheck,
  Shield,
  ScanLine,
  Sprout,
  Activity,
  FlaskConical,
  Workflow,
  Apple,
  UtensilsCrossed,
  Factory,
  Microscope,
  Code,
}
export function SolutionIcon({ name, size = 26 }: { name?: string | null; size?: number }) {
  const Icon = (name && icons[name as keyof typeof icons]) || icons[name?.toLowerCase() as keyof typeof icons] || Workflow
  return <Icon size={size} strokeWidth={1.75} />
}
export function Eyebrow({ children }: { children: React.ReactNode }) { return <p className="eyebrow">{children}</p> }
export function SectionHeading({ title, description, href, linkText, id, locale = 'zh' }: { label?: string; title: string; description?: string; href?: string; linkText?: string; id?: string; locale?: Locale }) { return <div className="section-heading"><div><h2 id={id}>{title}</h2>{description && <p>{description}</p>}</div>{href && <Link className="text-link" href={href}>{linkText || (locale === 'en' ? 'Learn more' : '了解更多')}<ArrowUpRight size={19} /></Link>}</div> }
export function Breadcrumbs({ items, locale = 'zh' }: { items: { label: string; href?: string }[]; locale?: Locale }) { return <nav aria-label={locale === 'en' ? 'Breadcrumb' : '面包屑'} className="breadcrumbs"><Link prefetch={false} href={localeHref('/', locale)}>{dict(locale).home}</Link>{items.map((i, index) => <span key={index}><ChevronRight size={13} />{i.href ? <Link prefetch={false} href={i.href}>{i.label}</Link> : <span aria-current="page">{i.label}</span>}</span>)}</nav> }
export function PageHeading({ title, description, crumbs, locale = 'zh', aside }: { label?: string; title: string; description: string; crumbs?: { label: string; href?: string }[]; locale?: Locale; aside?: React.ReactNode }) {
  return (
    <section className={aside ? 'page-heading page-heading--split' : 'page-heading'}>
      <div className="container page-heading__inner">
        <div className="page-heading__copy">
          <Breadcrumbs items={crumbs || [{ label: title }]} locale={locale} />
          <h1>{title}</h1>
          <p className="lead">{description}</p>
        </div>
        {aside}
      </div>
    </section>
  )
}
export function ContactBand({ title, description, eyebrow, buttonText, href, locale = 'zh' }: { title?: string; description?: string; eyebrow?: string; buttonText?: string; href?: string; locale?: Locale }) {
  const en = locale === 'en'
  const label = eyebrow || (en ? "LET'S CONNECT" : '交流与合作')
  const heading = title || (en ? 'Start with one specific requirement.' : '从一个具体需求，开始合作。')
  const copy = description || (en ? 'Tell us about your application and we will work out a suitable instrument and delivery path together.' : '告诉我们您的应用场景，一起找到合适的设备与实施路径。')
  return <section className="contact-band"><div className="container"><div><Eyebrow>{label}</Eyebrow><h2>{heading}</h2><p>{copy}</p></div><Button asChild><Link href={href || localeHref('/contact', locale)}>{buttonText || (en ? 'Talk to us' : '与我们交流')} <ArrowUpRight size={18} /></Link></Button></div></section>
}
type CardDoc = { id: number; title: string; slug: string; description: string; category?: string | null; categoryLabel?: string | null; model?: string | null; image?: unknown; imagePath?: string | null }
export function ProductCard({ product: raw, locale = 'zh' }: { product: CardDoc; locale?: Locale }) {
  const product = localizeProduct(raw, locale)
  const href = localeHref(`/products/${product.slug}`, locale)
  const en = locale === 'en'
  const meta = categories.find(item => item.slug === product.category)
  const kindLabel = product.categoryLabel || (en ? meta?.nameEn : meta?.name) || displayModel(product, locale)
  return (
    <article className="product-card concise-product">
      <Link href={href} className="product-image" aria-label={en ? `View ${product.title}` : `查看${product.title}`}>
        <ProductCardImage src={productCardImageOf(product)} title={product.title} placeholder={en ? 'Photo pending verification' : '设备实拍待核实'} sizes="(max-width: 700px) 50vw, (max-width: 1280px) 30vw, 340px" />
        {product.slug === '422' && <span className="product-card-flag">{en ? 'Flagship product' : '重点产品'}</span>}
      </Link>
      <div className="product-card-body">
        <div className="product-card-title">
          <h3><Link href={href}>{productName(product)}</Link></h3>
          <span className="product-model">{kindLabel}</span>
        </div>
        <p>{productPurpose(product)}</p>
        <div className="product-card-footer">
          <Link className="product-card-details" href={href}>
            {en ? 'View details' : '查看详情'} <ArrowRight size={15} aria-hidden="true" />
          </Link>
          <CompareToggle
            slug={product.slug}
            label={en ? 'Add to compare' : '加入比较'}
            entryLabel={kindLabel}
            selectedLabel={en ? 'Added' : '已加入'}
            maxLabel={en ? 'You can compare up to three models.' : '最多同时对比三款产品。'}
          />
        </div>
      </div>
    </article>
  )
}
export function StoryCard({ doc, type = 'cases', compact = false, summaryToggle = false, locale = 'zh' }: { doc: CardDoc; summaryToggle?: boolean; type?: string; compact?: boolean; locale?: Locale }) { const href = localeHref(`/${type}/${doc.slug}`, locale); return <article className={`story-card${compact ? ' compact-story' : ''}`}><Link href={href} className="story-image"><Image src={imageOf(doc)} alt={doc.title} fill sizes="(max-width: 700px) 100vw, 50vw" /></Link><div className="story-body"><h3><Link href={href}>{doc.title}</Link></h3>{summaryToggle ? <details><summary>{locale === 'en' ? 'Case summary' : '案例摘要'}</summary><p>{doc.description}</p></details> : <p>{compact ? (locale === 'en' ? doc.description.split(/(?<=[.!?])\s+/)[0] : doc.description.split('。')[0] + '。') : doc.description}</p>}{!compact && <Link className="text-link" href={href}>{dict(locale).storyDetails} <ArrowRight size={17} /></Link>}</div></article> }
export function TextSections({ sections, locale = 'zh' }: { sections?: { heading?: string | null; text: string; id?: string | null }[] | null; locale?: Locale }) {
  return <div className="prose">{sections?.map((section, i) => (
    <section key={section.id || i}>
      {section.heading && <h2 lang={locale === 'en' && hasChineseCopy(section.heading) ? 'zh-CN' : undefined}>{section.heading}</h2>}
      <p lang={locale === 'en' && hasChineseCopy(section.text) ? 'zh-CN' : undefined}>{section.text}</p>
    </section>
  ))}</div>
}
export function CheckList({ items, locale = 'zh' }: { items?: { text: string; id?: string | null }[] | null; locale?: Locale }) {
  return <ul className="check-list">{items?.map((item, i) => (
    <li key={item.id || i}><Check size={18} /><span lang={locale === 'en' && hasChineseCopy(item.text) ? 'zh-CN' : undefined}>{item.text}</span></li>
  ))}</ul>
}
export function Empty({ title, text, locale = 'zh' }: { title?: string; text?: string; locale?: Locale }) { const t = dict(locale); return <div className="empty"><SearchMark /><h3>{title || t.searchEmptyTitle}</h3><p>{text || t.searchEmptyHint}</p><Link className="text-link" href={localeHref('/contact', locale)}>{t.searchEmptyLink} <ArrowUpRight size={17} /></Link></div> }
function SearchMark() { return <ScanLine size={34} strokeWidth={1.3} /> }
