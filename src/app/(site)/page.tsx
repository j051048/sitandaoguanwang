import Link from 'next/link'
import Image from 'next/image'
import { ArrowUpRight } from 'lucide-react'
import { getCatalog, getHomeHighlights, getSettings } from '@/lib/catalog'
import { HomeApplications, HomeHero } from '@/components/home-intro'
import { HomeCapabilities } from '@/components/home-capabilities'
import { ContactBand, ProductCard, SectionHeading, StoryCard } from '@/components/site'
import { ProductTabs } from '@/components/product-tabs'
import { pageMetadata } from '@/lib/metadata'

const homeTitle = '斯坦道科学仪器|原位营养盐分析仪|原位多参数分析仪|海洋生态监测浮标|海洋监测|防灾减灾|赤潮预警|海洋观测'
const homeDescription = '厦门斯坦道成立于2002年，专注海洋生态监测传感器、在线水环境监测仪器和食品安全检测仪器，提供原位监测、生态预警、防灾减灾与食品快检解决方案。'

export const metadata = { ...pageMetadata('斯坦道科学仪器', homeDescription, '/', '/spaq/brand/og-default.jpg', 'zh', { zh: '/', en: '/en' }), title: { absolute: homeTitle } }

const marineCategories = ['walk', 'in-situ', 'aquaculture', 'estuary']

export default async function Home() {
  const { products, cases } = await getCatalog()
  const [settings, homeHighlights] = await Promise.all([getSettings(), getHomeHighlights()])
  const featuredFirst = (a: typeof products[number], b: typeof products[number]) => Number(Boolean(b.featured)) - Number(Boolean(a.featured))
  const equipment = products.filter(p => marineCategories.includes(String(p.category))).sort(featuredFirst).slice(0, 4)
  const testing = products.filter(p => String(p.category) === 'food-safety').sort(featuredFirst).slice(0, 4)
  const stories = ['200', '395'].flatMap(slug => cases.filter(c => c.slug === slug && c.kind === 'application'))
  const phone = settings.salesPhone || settings.phone
  return <div className="home-simple">
    <HomeHero locale="zh" />
    <HomeApplications highlights={homeHighlights.items} locale="zh" />
    <HomeCapabilities locale="zh" />
    <section className="section light-section" aria-labelledby="products-title"><div className="container"><SectionHeading title="产品中心" id="products-title" href="/products" linkText="全部产品" /><ProductTabs labels={['海洋监测装备', '食品安全检测']} equipment={<div className="product-grid featured-products">{equipment.map(p => <ProductCard key={p.id} product={p} />)}</div>} platforms={<div className="product-grid featured-products">{testing.map(p => <ProductCard key={p.id} product={p} />)}</div>} /></div></section>
    <section className="section" aria-labelledby="cases-title"><div className="container"><SectionHeading title="应用案例" id="cases-title" href="/cases" linkText="全部案例" /><div className="story-grid home-stories">{stories.map(c => <StoryCard key={c.id} doc={c} compact summaryToggle />)}</div></div></section>
    <section className="section home-about" aria-labelledby="about-title"><div className="container home-about-grid"><div className="home-about-image"><Image src="/spaq/brand/about-lab.webp" alt="斯坦道工程师在实验室调试分析仪器" fill sizes="(max-width:700px) 100vw, 45vw" /></div><div><h2 id="about-title">关于斯坦道</h2><p className="home-about-copy">厦门斯坦道科学仪器股份有限公司成立于2002年，专注海洋生态监测、水环境在线监测与食品安全检测。</p><ul className="credential-list"><li>国家重点支持的专精特新“小巨人”企业</li><li>国家高新技术企业</li><li>国家知识产权优势企业</li></ul><p className="credential-source"><Link href="/about/qualifications">查看荣誉资质 ↗</Link></p><Link className="text-link" href="/about">了解公司 <ArrowUpRight size={18} /></Link><div className="home-about-contact">{phone && <a href={`tel:${phone}`}>{phone}</a>}<Link className="text-link" href="/contact">业务咨询 <ArrowUpRight size={17} /></Link></div><div className="home-wechat"><Image src="/spaq/brand/wechat-qr.webp" alt="斯坦道微信公众号二维码，扫码关注" width={282} height={282} unoptimized /><div className="home-wechat-copy"><strong>微信公众号</strong><span>扫码关注，获取产品资料</span></div></div></div></div></section>
    <ContactBand locale="zh" title="让中国的水更清、海更蓝、食品更安全" description="告诉我们您的监测场景、检测指标与项目需求，一起找到合适的仪器与解决方案。" buttonText="与我们交流" href="/contact?mode=general" />
  </div>
}
