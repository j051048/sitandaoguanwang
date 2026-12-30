import Link from 'next/link'
import Image from 'next/image'
import { ArrowUpRight, Award, BadgeCheck, ShieldCheck } from 'lucide-react'
import { getCatalog, getHomeHighlights, getSettings } from '@/lib/catalog'
import { getHomePageContent } from '@/lib/page-content'
import { HomeApplications, HomeFlagship, HomeHero } from '@/components/home-intro'
import { HomeCapabilities } from '@/components/home-capabilities'
import { ContactBand, ProductCard, SectionHeading, StoryCard } from '@/components/site'
import { ProductTabs } from '@/components/product-tabs'
import { pageMetadata } from '@/lib/metadata'
import { recommendedProductOrder } from '@/lib/product-presentation'
import { MotionStagger } from '@/components/motion-reveal'

export async function generateMetadata() {
  const home = await getHomePageContent()
  return {
    ...pageMetadata(home.seoTitle, home.seoDescription, '/', '/spaq/brand/og-default.jpg', 'zh', { zh: '/', en: '/en' }),
    title: { absolute: home.seoTitle },
  }
}

const marineCategories = ['walk', 'in-situ', 'estuary']

export default async function Home() {
  const { products, cases } = await getCatalog()
  const [settings, homeHighlights, home] = await Promise.all([getSettings(), getHomeHighlights(), getHomePageContent()])
  const flagship = products.find(p => p.slug === '422')
  const equipment = products.filter(p => marineCategories.includes(String(p.category))).sort(recommendedProductOrder).slice(0, 4)
  const testing = products.filter(p => String(p.category) === 'food-safety').sort(recommendedProductOrder).slice(0, 4)
  const stories = home.featuredCaseSlugs.flatMap(slug => cases.filter(c => c.slug === slug && c.kind === 'application'))
  const phone = settings.salesPhone || settings.phone
  return <div className="home-simple">
    <HomeHero locale="zh" content={home} />
    {flagship && <HomeFlagship product={flagship} locale="zh" />}
    <HomeApplications highlights={homeHighlights.items} locale="zh" content={home} />
    <HomeCapabilities locale="zh" content={home} />
    <section className="section light-section" aria-labelledby="products-title"><div className="container"><SectionHeading title={home.productsTitleZh} id="products-title" href="/products" linkText={home.productsLinkZh} /><ProductTabs labels={['海洋监测装备', '食品安全检测']} equipment={<MotionStagger className="product-grid featured-products">{equipment.map(p => <ProductCard key={p.id} product={p} />)}</MotionStagger>} platforms={<MotionStagger className="product-grid featured-products">{testing.map(p => <ProductCard key={p.id} product={p} />)}</MotionStagger>} /></div></section>
    <section className="section" aria-labelledby="cases-title"><div className="container"><SectionHeading title={home.casesTitleZh} id="cases-title" href="/cases" linkText={home.casesLinkZh} /><MotionStagger className="story-grid home-stories">{stories.map(c => <StoryCard key={c.id} doc={c} compact summaryToggle />)}</MotionStagger></div></section>
    <section className="section home-about" aria-labelledby="about-title"><div className="container home-about-grid"><div className="home-about-image"><Image src={home.aboutImage} alt={home.aboutImageAltZh} fill sizes="(max-width:700px) 100vw, 45vw" /></div><div><h2 id="about-title">{home.aboutTitleZh}</h2><p className="home-about-copy">{home.aboutCopyZh}</p><ul className="credential-list">{home.credentials.map((credential, index) => <li key={index}><span className="credential-list__icon">{index === 0 ? <ShieldCheck size={17} strokeWidth={1.8} /> : index === 1 ? <BadgeCheck size={17} strokeWidth={1.8} /> : <Award size={17} strokeWidth={1.8} />}</span><span>{credential.textZh}</span></li>)}</ul><p className="credential-source"><Link href="/about/qualifications">{home.credentialsLinkZh} ↗</Link></p><Link className="text-link" href="/about">{home.companyLinkZh} <ArrowUpRight size={18} /></Link><div className="home-about-card"><div className="home-about-contact">{phone && <a className="home-about-phone" href={`tel:${phone}`}>{phone}</a>}<Link className="button button-primary button-small" href="/contact">业务咨询 <ArrowUpRight size={16} /></Link></div><div className="home-wechat"><Image src={home.qrImage} alt={`${home.qrTitleZh}二维码，${home.qrNoteZh}`} width={88} height={88} unoptimized /><div className="home-wechat-copy"><strong>{home.qrTitleZh}</strong><span>{home.qrNoteZh}</span></div></div></div></div></div></section>
    <ContactBand locale="zh" title={home.contactTitleZh} description={home.contactDescriptionZh} buttonText={home.contactButtonZh} href={home.contactHref} />
  </div>
}
