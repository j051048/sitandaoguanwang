import Link from 'next/link'
import Image from 'next/image'
import { ArrowUpRight, Award, BadgeCheck, ShieldCheck } from 'lucide-react'
import { getCatalog, getHomeHighlights, getSettings } from '@/lib/catalog'
import { getHomePageContent } from '@/lib/page-content'
import { settingsForLocale } from '@/lib/settings-presentation'
import { pageMetadata } from '@/lib/metadata'
import { HomeApplications, HomeFlagship, HomeHero } from '@/components/home-intro'
import { HomeCapabilities } from '@/components/home-capabilities'
import { ContactBand, ProductCard, SectionHeading, StoryCard } from '@/components/site'
import { ProductTabs } from '@/components/product-tabs'
import { recommendedProductOrder } from '@/lib/product-presentation'
import { MotionStagger } from '@/components/motion-reveal'
import { localizeCase } from '@/lib/content-i18n'
import { enText } from '@/lib/english-ui'

export async function generateMetadata() {
  return pageMetadata(
    'Monitoring Instruments & Food-Safety Testing',
    'Xiamen Standards Scientific Instruments develops in-situ water-quality sensors, monitoring buoys, nutrient analysers and food-safety testing instruments.',
    '/en', undefined, 'en', { zh: '/', en: '/en' },
  )
}

const marineCategories = ['walk', 'in-situ', 'estuary']

export default async function EnglishOverviewPage() {
  const { products, cases } = await getCatalog()
  const [settingsData, homeHighlights, home] = await Promise.all([getSettings(), getHomeHighlights(), getHomePageContent()])
  const settings = settingsForLocale(settingsData, 'en')
  const flagship = products.find(product => product.slug === '422')
  const equipment = products.filter(p => marineCategories.includes(String(p.category))).sort(recommendedProductOrder).slice(0, 4)
  const testing = products.filter(p => String(p.category) === 'food-safety').sort(recommendedProductOrder).slice(0, 4)
  const stories = home.featuredCaseSlugs.flatMap(slug => cases.filter(c => c.slug === slug && c.kind === 'application')).map(c => localizeCase(c, 'en'))
  const phone = settings.salesPhone || settings.phone
  return (
    <div lang="en" className="home-simple">
      <HomeHero locale="en" content={home} />
      {flagship && <HomeFlagship product={flagship} locale="en" />}
      <HomeApplications highlights={homeHighlights.items} locale="en" content={home} />
      <HomeCapabilities locale="en" content={home} />

      <section className="section light-section" aria-labelledby="products-title">
        <div className="container">
          <SectionHeading title={home.productsTitleEn} id="products-title" href="/en/products" linkText={home.productsLinkEn} />
          <ProductTabs
            labels={['Marine monitoring equipment', 'Food safety testing']}
            label="Product types"
            equipment={<MotionStagger className="product-grid featured-products">{equipment.map(p => <ProductCard key={p.id} product={p} locale="en" />)}</MotionStagger>}
            platforms={<MotionStagger className="product-grid featured-products">{testing.map(p => <ProductCard key={p.id} product={p} locale="en" />)}</MotionStagger>}
          />
        </div>
      </section>

      <section className="section" aria-labelledby="cases-title">
        <div className="container">
          <SectionHeading title={home.casesTitleEn} id="cases-title" href="/en/cases" linkText={home.casesLinkEn} />
          <MotionStagger className="story-grid home-stories">{stories.map(c => <StoryCard key={c.id} doc={c} compact summaryToggle locale="en" />)}</MotionStagger>
        </div>
      </section>

      <section className="section home-about" aria-labelledby="about-title">
        <div className="container home-about-grid">
          <div className="home-about-image">
            <Image src={home.aboutImage} alt={home.aboutImageAltEn} fill sizes="(max-width:700px) 100vw, 45vw" />
          </div>
          <div>
            <h2 id="about-title">{home.aboutTitleEn}</h2>
            <p className="home-about-copy">{home.aboutCopyEn}</p>
            <ul className="credential-list">
              {home.credentials.map((credential, index) => (
                <li key={index}>
                  <span className="credential-list__icon">{index === 0 ? <ShieldCheck size={17} strokeWidth={1.8} /> : index === 1 ? <BadgeCheck size={17} strokeWidth={1.8} /> : <Award size={17} strokeWidth={1.8} />}</span>
                  <span>{enText(credential.textEn)}</span>
                </li>
              ))}
            </ul>
            <p className="credential-source"><Link href="/en/about/qualifications">{home.credentialsLinkEn} ↗</Link></p>
            <Link className="text-link" href="/en/about">{home.companyLinkEn} <ArrowUpRight size={18} /></Link>
            <div className="home-about-card">
              <div className="home-about-contact">
                {phone && <a className="home-about-phone" href={`tel:${phone}`}>{phone}</a>}
                <Link className="button button-primary button-small" href="/en/contact">Business inquiry <ArrowUpRight size={16} /></Link>
              </div>
              <div className="home-wechat">
                <Image src={home.qrImage} alt={`${home.qrTitleEn} QR code — ${home.qrNoteEn}`} width={88} height={88} unoptimized />
                <div className="home-wechat-copy"><strong>{home.qrTitleEn}</strong><span>{home.qrNoteEn}</span></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="english-company-title">
        <div className="container reading-grid">
          <div className="prose">
            <h2 id="english-company-title">{home.internationalTitle}</h2>
            <p>{home.internationalText}</p>
            <Link className="text-link" href="/en/about">About Standards <ArrowUpRight size={16} /></Link>
          </div>
          <aside className="info-aside">
            {settings.phone && <p><strong>Phone:</strong><br /><a href={`tel:${settings.phone}`}>{settings.phone}</a></p>}
            {settings.email && <p><strong>Email:</strong><br /><a href={`mailto:${settings.email}`}>{settings.email}</a></p>}
            {settings.address && <p><strong>Headquarters:</strong><br />{settings.address}</p>}
            {settings.labAddress && <p><strong>R&amp;D Laboratory:</strong><br />{settings.labAddress}</p>}
            <Link className="text-link" href="/en/contact">Send Message <ArrowUpRight size={16} /></Link>
          </aside>
        </div>
      </section>

      <ContactBand
        locale="en"
        title={home.contactTitleEn}
        description={home.contactDescriptionEn}
        buttonText={home.contactButtonEn}
        href="/en/contact"
      />
    </div>
  )
}
