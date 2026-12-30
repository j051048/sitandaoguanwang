import Image from 'next/image'
import Link from 'next/link'
import { Suspense } from 'react'
import { ArrowUpRight, FlaskConical, MapPin, Phone, Printer, Workflow } from 'lucide-react'
import { getCatalog, getSettings } from '@/lib/catalog'
import { dict, localeHref, type Locale } from '@/lib/i18n'
import { ContactBand, Eyebrow, PageHeading, SectionHeading } from '../site'
import { Button } from '../ui/button'
import { InquiryForm } from '../inquiry-form'
import { value, type Query } from './catalog-pages'
import { localizeProduct } from '@/lib/content-i18n'
import { enText, localizeTextFields } from '@/lib/english-ui'
import { settingsForLocale } from '@/lib/settings-presentation'
import { inquiryConfigured } from '@/lib/inquiry-config'
import { normalizeInquiryMode } from '@/lib/inquiry-modes'
import { inquirySubject } from '@/lib/inquiry-subject'
import { getAboutPageContent, getLegalPageContent, getResearchPageContent, getSupportPageContent } from '@/lib/page-content'
import { resourceFileURL } from '@/lib/sitandao-cms'

export async function AboutPage({ locale = 'zh' }: { locale?: Locale }) {
  const t = dict(locale)
  const en = locale === 'en'
  const tx = (text: string) => en ? enText(text) : text
  const [settings, about] = await Promise.all([getSettings(), getAboutPageContent()])
  const s = settingsForLocale(settings, locale)
  const profile = en ? about.profileEn : about.profileZh
  const capabilities = about.capabilities
  const culture = about.culture
  const history = about.history
  const partners = about.partners
  const businessBadges = ['业务方向一', '业务方向二', '业务方向三']

  return (
    <div className="about-simple">
      <PageHeading locale={locale} label="ABOUT US" title={t.aboutTitle} description={t.aboutDescription} />
      <section className="section">
        <div className="container about-intro">
          <Image src={about.profileImage} alt={en ? about.profileImageAltEn : about.profileImageAltZh} width={900} height={600} priority />
          <div>
            <span className="badge">{en ? 'COMPANY PROFILE · 01' : '公司介绍 · 01'}</span>
            <h2 className="section-subtitle about-heading">{en ? about.profileHeadingEn : about.profileHeadingZh}</h2>
            {profile.map(text => <p className="lead" key={text.slice(0, 12)}>{text}</p>)}
            <div className="button-row about-actions">
              <Button asChild><Link href={localeHref('/about/qualifications', locale)}>{en ? 'Honours and partnerships' : '查看荣誉资质与产学研合作'} <ArrowUpRight size={17} /></Link></Button>
              <Button asChild variant="outline"><Link href={localeHref('/research', locale)}>{en ? 'R&D capabilities' : '了解技术与研发体系'}</Link></Button>
            </div>
          </div>
        </div>
      </section>

      <section className="section light-section">
        <div className="container">
          <SectionHeading label="CORE BUSINESS" title={en ? about.coreTitleEn : about.coreTitleZh} description={en ? about.coreDescriptionEn : about.coreDescriptionZh} />
          <div className="service-grid">
            {capabilities.map((item, index) => <div className="service-item" key={`${item.titleZh}-${index}`}>
              <span className="badge">{en ? 'BUSINESS AREA' : businessBadges[index] || '业务方向'}</span>
              <h3 className="pillar-title">{en ? item.titleEn : item.titleZh}</h3>
              <p className="pillar-copy">{tx(item.text)}</p>
              <Link className="text-link pillar-link" href={localeHref(item.href, locale)}>{en ? item.linkEn : item.linkZh} <ArrowUpRight size={17} /></Link>
            </div>)}
          </div>
        </div>
      </section>

      <section className="section dark-tech-band">
        <div className="container">
          <SectionHeading label="CULTURE & MISSION" title={en ? about.cultureTitleEn : about.cultureTitleZh} description={en ? about.cultureDescriptionEn : about.cultureDescriptionZh} />
          <div className="process">
            {culture.map((item, i) => <div key={`${item.title}-${i}`}><span>0{i + 1}</span><h3>{tx(item.title)}</h3><p>{tx(item.text)}</p></div>)}
          </div>
        </div>
      </section>

      <section className="section" id="history">
        <div className="container">
          <SectionHeading label="MILESTONES" title={en ? about.historyTitleEn : about.historyTitleZh} description={en ? about.historyDescriptionEn : about.historyDescriptionZh} />
          <div className="service-grid">
            {history.map(item => <div className="service-item" key={item.period}>
              <span className="badge">MILESTONE</span>
              <h3 className="pillar-title">{item.period}</h3>
              <p className="pillar-copy">{tx(item.text)}</p>
            </div>)}
          </div>
        </div>
      </section>

      <section className="section light-section">
        <div className="container">
          <SectionHeading label="ACADEMIC PARTNERS" title={en ? about.partnersTitleEn : about.partnersTitleZh} description={en ? about.partnersDescriptionEn : about.partnersDescriptionZh} />
          <div className="service-grid">
            {partners.map((partner, index) => <div className="service-item" key={`${partner.nameZh}-${index}`}>
              <h3>{en ? partner.nameEn : partner.nameZh}</h3>
              <p className="partner-copy">{tx(partner.text)}</p>
            </div>)}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHeading locale={locale} title={en ? about.locationTitleEn : about.locationTitleZh} href={localeHref('/contact', locale)} linkText={en ? 'Contact us' : '预约来访或业务洽谈'} />
          <div className="two-col">
            <div className="service-item about-location">
              <h3 className="subheading about-location-title"><MapPin size={20} color="#0d7d6c" /> {en ? 'Company address' : '公司地址'}</h3>
              <p className="lead about-location-address">{s.address}</p>
              <p className="about-location-note">{en ? about.locationNoteEn : about.locationNoteZh}</p>
            </div>
            <div className="service-item about-location">
              <h3 className="subheading about-location-title"><Phone size={20} color="#0d7d6c" /> {en ? 'Service network' : '服务网络'}</h3>
              <p className="lead about-location-address">{en ? about.serviceNetworkEn : about.serviceNetworkZh}</p>
              <p className="about-location-note">{en ? about.serviceNetworkNoteEn : about.serviceNetworkNoteZh}</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export async function QualificationsPage({ locale = 'zh' }: { locale?: Locale }) {
  const t = dict(locale)
  const en = locale === 'en'
  const tx = (text: string) => en ? enText(text) : text
  const about = await getAboutPageContent()
  return (
    <>
      <PageHeading locale={locale} label="HONORS & QUALIFICATIONS" title={t.qualificationsTitle} description={t.qualificationsDescription} crumbs={[{ label: t.breadcrumbAbout, href: localeHref('/about', locale) }, { label: t.qualificationsTitle }]} />
      <section className="section">
        <div className="container">
          <SectionHeading label="HONORS" title={en ? about.honorsTitleEn : about.honorsTitleZh} description={en ? about.honorsDescriptionEn : about.honorsDescriptionZh} />
          <div className="service-grid">
            {about.honors.map((honor, index) => <div className="service-item" key={`${honor.title}-${index}`}>
              <Image src={honor.image} alt={tx(honor.title)} width={640} height={420} style={{ width: '100%', height: 190, objectFit: 'contain', marginBottom: 16 }} />
              <h3 style={{ fontSize: 17 }}>{tx(honor.title)}</h3>
            </div>)}
          </div>
          <p className="source-note">{en ? about.honorsSourceNoteEn : about.honorsSourceNoteZh}</p>
        </div>
      </section>
      <section className="section light-section">
        <div className="container">
          <SectionHeading label="PARTNERS" title={en ? about.qualificationPartnersTitleEn : about.qualificationPartnersTitleZh} description={en ? about.qualificationPartnersDescriptionEn : about.qualificationPartnersDescriptionZh} />
          <div className="service-grid">
            {about.partners.map((partner, index) => <div className="service-item" key={`${partner.nameZh}-${index}`}>
              <h3>{en ? partner.nameEn : partner.nameZh}</h3>
              <p className="partner-copy">{tx(partner.text)}</p>
            </div>)}
          </div>
          <div className="button-row qualification-actions">
            <Button asChild><Link href={`${localeHref('/contact', locale)}?subject=${encodeURIComponent(en ? 'Request qualification documents' : '获取企业资质与产学研资料')}`}>{en ? 'Request documents' : '咨询相关资料'} <ArrowUpRight size={17} /></Link></Button>
            <Button asChild variant="outline"><Link href={localeHref('/research', locale)}>{en ? 'R&D capabilities' : '前往技术与研发板块'}</Link></Button>
          </div>
        </div>
      </section>
    </>
  )
}

export async function ResearchPage({ locale = 'zh' }: { locale?: Locale }) {
  const t = dict(locale)
  const en = locale === 'en'
  const tx = (text: string) => en ? enText(text) : text
  const research = await getResearchPageContent()
  const icons = { flask: FlaskConical, workflow: Workflow, 'map-pin': MapPin }
  return (
    <>
      <PageHeading locale={locale} label="RESEARCH & ENGINEERING" title={t.researchTitle} description={t.researchDescription} />
      <section className="section">
        <div className="container">
          <SectionHeading label="FOUR RESEARCH DIRECTIONS" title={en ? research.directionsTitleEn : research.directionsTitleZh} description={en ? research.directionsDescriptionEn : research.directionsDescriptionZh} />
          <div className="service-grid">
            {research.directions.map(({ icon, badge, title, text }) => {
              const Icon = icons[icon] || Workflow
              return <div className="service-item" key={title}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Icon size={28} strokeWidth={1.4} color="#0d7d6c" />
                <span className="badge">{tx(badge)}</span>
              </div>
              <h3 style={{ marginTop: 14 }}>{tx(title)}</h3>
              <p style={{ marginTop: 10, lineHeight: 1.7 }}>{tx(text)}</p>
            </div>})}
          </div>
        </div>
      </section>
      <section className="focus-section">
        <div className="container focus-grid">
          <div>
            <Eyebrow>INDUSTRY–ACADEMIA COOPERATION</Eyebrow>
            <h2 style={{ fontSize: 26, lineHeight: 1.35, marginTop: 10 }}>{en ? research.focusTitleEn : research.focusTitleZh}</h2>
            <p style={{ marginTop: 14, lineHeight: 1.8 }}>{en ? research.focusTextEn : research.focusTextZh}</p>
            <div style={{ marginTop: 24 }}><Link className="text-link" href={localeHref('/products', locale)}>{en ? research.focusLinkEn : research.focusLinkZh} <ArrowUpRight size={18} /></Link></div>
          </div>
          <Image src={research.focusImage} alt={en ? research.focusImageAltEn : research.focusImageAltZh} width={1100} height={700} style={{ width: '100%', height: 'auto', borderRadius: 8, boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }} />
        </div>
      </section>
      <section className="section">
        <div className="container">
          <SectionHeading label="FROM RESEARCH TO APPLICATION" title={en ? research.processTitleEn : research.processTitleZh} description={en ? research.processDescriptionEn : research.processDescriptionZh} />
          <div className="process">
            {research.process.map((item, i) => <div key={item.title}><span>0{i + 1}</span><h3>{tx(item.title)}</h3><p>{tx(item.text)}</p></div>)}
          </div>
        </div>
      </section>
      <ContactBand locale={locale} title={en ? research.contactTitleEn : research.contactTitleZh} description={en ? research.contactDescriptionEn : research.contactDescriptionZh} />
    </>
  )
}

export async function SupportPage({ query, locale = 'zh' }: { query: Query; locale?: Locale }) {
  const t = dict(locale)
  const en = locale === 'en'
  const tx = (text: string) => en ? enText(text) : text
  const [support, catalog] = await Promise.all([getSupportPageContent(), getCatalog()])
  const { products: rawProducts, resources } = catalog
  const products = rawProducts.map(p => localizeProduct(p, locale))
  const term = value(query, 'q').trim().toLowerCase()
  const productRows = products.filter(p => !term || `${p.title} ${p.model || ''}`.toLowerCase().includes(term))
  const docs = resources
    .map(doc => localizeTextFields(doc, locale))
    .map(doc => ({ doc, url: resourceFileURL(doc) }))
    .filter(({ doc }) => !term || `${doc.title} ${doc.description || ''} ${doc.fileLabel || ''}`.toLowerCase().includes(term))
  const documentCount = productRows.length + docs.length

  return (
    <>
      <PageHeading locale={locale} label="PROFESSIONAL SERVICES & SUPPORT" title={t.supportTitle} description={t.supportDescription} />
      <section className="section">
        <div className="container">
          <SectionHeading label="SERVICE NETWORK" title={tx(en ? support.networkTitleEn : support.networkTitleZh)} description={tx(en ? support.networkDescriptionEn : support.networkDescriptionZh)} />
          <div className="service-grid">
            {support.cards.map(card => <div className="service-item" key={card.title}>
              <h3>{tx(card.title)}</h3>
              <p className="support-copy">{tx(card.text)}</p>
              {card.href.startsWith('tel:') ? <a className="text-link support-link" href={card.href}>{tx(card.link)} <ArrowUpRight size={17} /></a> : <Link className="text-link support-link" href={localeHref(card.href, locale)}>{tx(card.link)} <ArrowUpRight size={17} /></Link>}
            </div>)}
          </div>
          <figure className="support-flow"><Image src={support.flowImage} alt={en ? support.flowImageAltEn : support.flowImageAltZh} width={1919} height={738} style={{ width: '100%', height: 'auto' }} /></figure>
        </div>
      </section>

      <section className="section light-section">
        <div className="container">
          <SectionHeading label="DOCUMENTS & SPECIFICATIONS" title={en ? support.documentsTitleEn : support.documentsTitleZh} description={en ? support.documentsDescriptionEn : support.documentsDescriptionZh} />
          <form action={localeHref('/support', locale)} className="search-form">
            <div className="search-input"><input name="q" placeholder={t.supportSearchPlaceholder} aria-label={t.supportSearchAria} defaultValue={value(query, 'q')} maxLength={100} className="support-search-input" /></div>
            <Button type="submit">{t.supportSearchButton}</Button>
          </form>
          <div className="results-bar"><span>{en ? `${documentCount} documents and products` : `共 ${documentCount} 项资料与产品`}</span></div>
          <div className="download-list support-downloads">
            {docs.map(({ doc, url }) => <div key={`doc-${doc.slug || doc.id}`}>
              <div>
                <h3><a href={url} download>{doc.title}</a></h3>
                <p>{doc.description}</p>
              </div>
              <a className="text-link" href={url} download>{en ? 'Download' : '下载资料'} <ArrowUpRight size={16} /></a>
            </div>)}
            {productRows.map(p => {
              const askSpecHref = `${localeHref('/contact', locale)}?intent=product&mode=quote&subject=${encodeURIComponent((en ? 'Specification request: ' : '索取技术规格书：') + inquirySubject(p))}&from=${encodeURIComponent(localeHref('/support', locale))}#inquiry-form`
              return <div key={`product-${p.id}`}>
                <div>
                  <h3><Link href={localeHref(`/products/${p.slug}`, locale)}>{p.title}</Link></h3>
                  <p>{p.model ? t.supportModelPrefix + p.model + ' · ' : ''}{en ? 'Request official specification sheet & configuration' : '联系技术顾问获取规格书与配置方案'}</p>
                </div>
                <Link className="text-link" href={askSpecHref}>{t.requestSpec} <ArrowUpRight size={16} /></Link>
              </div>
            })}
          </div>
          {!documentCount && <p className="source-note">{t.supportNoMatch}</p>}
        </div>
      </section>
    </>
  )
}

async function ContactInquiry({ query, locale, phone, email, available }: {
  query: Promise<Query>
  locale: Locale
  phone: string
  email: string
  available: boolean
}) {
  const params = await query
  return <InquiryForm sourcePage={value(params, 'from')} key={`${locale}:${normalizeInquiryMode(value(params, 'mode'))}:${value(params, 'subject')}:${value(params, 'intent')}`} locale={locale} mode={normalizeInquiryMode(value(params, 'mode'))} subject={value(params, 'subject')} intent={value(params, 'intent')} phone={phone} email={email} available={available && inquiryConfigured()} />
}

export async function ContactPage({ query, locale = 'zh' }: { query: Promise<Query>; locale?: Locale }) {
  const t = dict(locale)
  const en = locale === 'en'
  const s = settingsForLocale(await getSettings(), locale)
  return <>
    <PageHeading locale={locale} label="CONTACT US" title={t.contactTitle} description={t.contactDescription} />
    <section className="section"><div className="container contact-layout">
      <div className="contact-details">
        <h2>{s.companyName}</h2>
        {s.partnerName && <p className="source-note">{en ? enText(s.partnerName) : s.partnerName}</p>}
        {s.phone && <div className="contact-method"><Phone size={23} /><div><strong>{t.contactPhone}</strong><a href={`tel:${s.phone}`}>{s.phone}</a></div></div>}
        {s.salesPhone && <div className="contact-method"><Phone size={23} /><div><strong>{en ? 'Sales hotline' : '销售热线'}</strong><a href={`tel:${s.salesPhone}`}>{s.salesPhone}</a></div></div>}
        {s.fax && <div className="contact-method"><Printer size={23} /><div><strong>{en ? 'Fax' : '传真'}</strong><span>{s.fax}</span></div></div>}
        {s.address && <div className="contact-method"><MapPin size={23} /><div><strong>{en ? 'Address' : '公司地址'}</strong><p>{s.address}</p></div></div>}
        <p className="source-note">{t.contactVisitNote}</p>
      </div>
      <div className="contact-inquiry">
        <Suspense fallback={<div id="inquiry-form" className="inquiry-form contact-inquiry-loading">
          <h2>{t.formTitle}</h2>
          <noscript><p>{en ? 'Enable JavaScript to open the enquiry form, or use the contact details on this page.' : '启用 JavaScript 可打开咨询表单，也可通过本页电话联系我们。'}</p></noscript>
          <div className="contact-inquiry-skeleton" aria-hidden="true"><span /><span /><span /></div>
        </div>}>
          <ContactInquiry query={query} locale={locale} phone={s.phone} email={s.email} available={s.status !== 'unavailable'} />
        </Suspense>
      </div>
    </div></section>
  </>
}

export async function PrivacyPage({ locale = 'zh' }: { locale?: Locale }) {
  const t = dict(locale)
  const en = locale === 'en'
  const [settings, legal] = await Promise.all([getSettings(), getLegalPageContent()])
  const s = settingsForLocale(settings, locale)
  const sections = en ? legal.privacy.en : legal.privacy.zh
  return <>
    <PageHeading locale={locale} label="PRIVACY" title={t.privacyTitle} description={t.privacyDescription} />
    <section className="section"><div className="container article-layout">
      <p className="legal-effective">{en ? 'Operator: Xiamen Standards Scientific Instruments Co., Ltd.' : `运营主体：${s.companyName}`}</p>
      <div className="prose">
        {sections.map((section, index) => <section key={`${section.heading}-${index}`}>
          <h2>{section.heading}</h2>
          {section.paragraphs.map((paragraph, paragraphIndex) => <p key={paragraphIndex}>{paragraph}</p>)}
        </section>)}
      </div>
    </div></section>
  </>
}
