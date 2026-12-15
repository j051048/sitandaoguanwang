import Image from 'next/image'
import Link from 'next/link'
import { Suspense } from 'react'
import { ArrowUpRight, FlaskConical, MapPin, Phone, Printer, Workflow } from 'lucide-react'
import { getCatalog, getSettings } from '@/lib/catalog'
import { dict, localeHref, type Locale } from '@/lib/i18n'
import { ContactBand, Eyebrow, PageHeading, SectionHeading, TextSections } from '../site'
import { Button } from '../ui/button'
import { InquiryForm } from '../inquiry-form'
import { value, type Query } from './catalog-pages'
import { localizeProduct } from '@/lib/content-i18n'
import { settingsForLocale } from '@/lib/settings-presentation'
import { inquiryConfigured } from '@/lib/inquiry-config'
import { normalizeInquiryMode } from '@/lib/inquiry-modes'
import { inquirySubject } from '@/lib/inquiry-subject'
import {
  sitandaoHistory,
  sitandaoHonors,
  sitandaoPrivacy,
  sitandaoProfile,
  sitandaoService,
  targetDocuments,
} from '@/lib/sitandao'

const capabilities = [
  {
    badge: '业务方向一',
    title: '海洋生态监测与观测',
    titleEn: 'Marine ecological monitoring and observation',
    text: '以原位监测传感器、营养盐自动分析仪、走航式分析仪器、生态监测浮标和自动监测系统，服务海洋防灾减灾、生态预警与海洋观测。',
    href: '/solutions#ocean',
    link: '查看海洋监测方案',
    linkEn: 'View marine monitoring solutions',
  },
  {
    badge: '业务方向二',
    title: '水环境与入海口在线监测',
    titleEn: 'Water environment and estuary monitoring',
    text: '面向饮用水水源、湖库、天然水体、地下水及入海河口，提供在线监测仪器、微型水站与数字化监测方案。',
    href: '/solutions#surface-water',
    link: '查看水环境监测方案',
    linkEn: 'View water monitoring solutions',
  },
  {
    badge: '业务方向三',
    title: '食品安全快速检测',
    titleEn: 'Rapid food-safety testing',
    text: '覆盖食品安全快速检测、农贸市场快检、粮食监管、劣质油检测与应急检测等场景，为食品安全提供现场解决方案。',
    href: '/solutions#food-safety',
    link: '查看食品安全方案',
    linkEn: 'View food-safety solutions',
  },
] as const

const culture = [
  ['自主创新', '坚持自主创新，形成具有完全自主知识产权的原位监测传感器、走航自动分析仪和原位生态监测浮标等技术成果。'],
  ['勤勉服务', '以完善的研发、生产、交付和运维团队，为客户提供持续、及时的技术支持和服务。'],
  ['产学研协同', '与厦门大学、浙江大学、香港城市大学、国家海洋重点实验室及中船重工七二五所等机构长期保持良好的产学研合作。'],
  ['企业使命', '让中国的水更清、海更蓝、食品更安全。'],
] as const

const partners = [
  ['厦门大学', 'Xiamen University', '在原位监测传感器、走航自动分析仪和生态监测浮标等技术方向开展长期产学研合作。'],
  ['浙江大学', 'Zhejiang University', '围绕海洋监测与环境监测技术开展产学研合作。'],
  ['香港城市大学', 'City University of Hong Kong', '围绕海洋生态监测相关技术开展产学研合作。'],
  ['国家海洋重点实验室、中船重工七二五所', 'State Key Laboratory of Marine Environmental Science; CSSC 725 Research Institute', '在海洋监测技术研发与工程应用方向保持长期合作。'],
] as const

const researchDirections = [
  {
    icon: FlaskConical,
    badge: '原位监测传感器',
    title: '原位水质与营养盐监测',
    text: '研发原位水质多参数分析仪、原位营养盐分析仪以及 pH、溶解氧、电导率、浊度等在线传感器，服务近海、入海口和养殖水体的长期连续监测。',
    href: '/products/category/in-situ',
  },
  {
    icon: Workflow,
    badge: '走航与实验室分析',
    title: '海水营养盐自动分析',
    text: 'iSEA 走航式（实验室）海水营养盐自动分析仪基于分光光度法和自动取样技术，面向科考船、近海调查和实验室分析场景。',
    href: '/products/category/walk',
  },
  {
    icon: MapPin,
    badge: '生态监测浮标',
    title: '海洋生态监测浮标系统',
    text: '将原位传感器、数据采集与通信系统集成于浮标、水上平台和渔排基，面向海洋生态预警、防灾减灾与养殖尾水监测。',
    href: '/products/category/aquaculture',
  },
  {
    icon: Workflow,
    badge: '食品安全快检',
    title: '食品安全快速检测技术',
    text: '围绕农残、重金属、劣质油、兽残等食品安全风险点，提供便携式、实验室型与车载移动式快速检测装备。',
    href: '/products/category/food-safety',
  },
] as const

const deliverySteps = [
  ['自主研发', '形成具有完全自主知识产权的原位监测传感器、走航自动分析仪和原位生态监测浮标等技术成果。'],
  ['产学研协同', '与厦门大学、浙江大学、香港城市大学、国家海洋重点实验室及中船重工七二五所等机构保持长期合作。'],
  ['检测与认证', '相关仪器产品取得生态环境部适用性检测报告、环保认证，通过国家海洋技术中心的检定、环境服务认证、软件成熟度 CMMI 认证和信息安全服务认证等。'],
  ['应用与服务', '为沿海省份自然资源、生态环境及海洋渔业部门提供监测装备与解决方案，并通过 20 余个服务网点提供交付和运维支持。'],
] as const

const serviceCards = [
  ['全国服务网络', '斯坦道设有 20 余个服务网点并设置备品备件库，保证产品供应和服务响应的快速高效。', '/contact', '联系我们'],
  ['24 小时服务热线', '全国统一服务热线 400-855-8955：按 2 号键进入售后专线，按 4 号键进入投诉建议专线。', 'tel:4008558955', '拨打服务热线'],
  ['安装调试与现场维修', '提供专业的现场安装调试、高效的现场故障维修，以及贴心的电话远程指导跟进。', '/contact', '咨询服务'],
  ['培训与持续支持', '提供系统、全面、持续的产品培训和严格、规范的岗前培训，帮助用户稳定使用仪器与系统。', '/contact', '咨询培训'],
] as const

const privacySections = [
  {
    heading: '信息收集与使用',
    text: `${sitandaoPrivacy[0]} ${sitandaoPrivacy[1]}`,
  },
  {
    heading: '信息安全',
    text: sitandaoPrivacy[2],
  },
  {
    heading: '查询、更正与删除',
    text: sitandaoPrivacy[3],
  },
  {
    heading: '访问统计',
    text: '本站可能使用不依赖 Cookie 的基础访问统计了解页面访问情况，统计信息不包含姓名、电话或咨询内容。',
  },
]

const privacySectionsEn = [
  {
    heading: 'Information we collect and how we use it',
    text: 'We only collect and use the information you voluntarily submit through the enquiry form — such as your name, contact details, organisation and requirement description — to respond to your enquiry, advise on products and arrange technical service. We do not use it for unrelated purposes.',
  },
  {
    heading: 'Information security',
    text: 'We take reasonable security measures to protect the information you submit. Except as required by law or authorised by you, we do not provide your personal information to unrelated third parties.',
  },
  {
    heading: 'Access, correction and deletion',
    text: 'You may call our national hotline 400-855-8955 to request access to, correction of or deletion of the enquiry information you submitted through this website.',
  },
  {
    heading: 'Analytics',
    text: 'This website may use cookie-free basic analytics to understand page visits. Such statistics do not include names, telephone numbers or enquiry content.',
  },
]

export async function AboutPage({ locale = 'zh' }: { locale?: Locale }) {
  const t = dict(locale)
  const en = locale === 'en'
  const s = settingsForLocale(await getSettings(), locale)
  const profile = en
    ? [
      'Founded in 2002, Xiamen Standards Scientific Instruments Co., Ltd. is a high-tech enterprise that has commercialised in-situ marine monitoring sensors, instruments and ecological monitoring buoys. The company has complete R&D, manufacturing, delivery and service teams. For more than a decade it has supplied self-developed ocean observation buoys, in-situ multiparameter water-quality analysers, in-situ nutrient analysers and underway (laboratory) nutrient analysers to natural-resource, ecological-environment and marine-fishery departments across coastal provinces.',
      'Standards believes in independent innovation and diligent service. It maintains long-term industry-academia-research cooperation with Xiamen University, Zhejiang University, City University of Hong Kong, the State Key Laboratory of Marine Environmental Science and CSSC 725 Research Institute. Its in-situ monitoring sensors, underway analysers and ecological monitoring buoys have been commercialised, and its instruments hold applicable-test reports and environmental-protection certification from the Ministry of Ecology and Environment, together with verification by the National Ocean Technology Center, environmental-service certification, CMMI software maturity certification and information-security service certification.',
      'Our mission: clearer water, bluer oceans and safer food in China.',
    ]
    : sitandaoProfile

  return (
    <div className="about-simple">
      <PageHeading locale={locale} label="ABOUT US" title={t.aboutTitle} description={t.aboutDescription} />
      {en && <div className="container"><p className="translation-note">{t.localeNotice}</p></div>}
      <section className="section">
        <div className="container about-intro">
          <Image src="/spaq/brand/about-lab.webp" alt={en ? 'Standards instrument laboratory' : '斯坦道仪器实验室'} width={900} height={600} priority />
          <div>
            <span className="badge">{en ? 'COMPANY PROFILE · 01' : '公司介绍 · 01'}</span>
            <h2 className="section-subtitle about-heading">{en ? 'Independent innovation, diligent service' : '自主创新，勤勉服务'}</h2>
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
          <SectionHeading label="CORE BUSINESS" title={en ? 'From marine monitoring to food safety' : '从海洋监测到食品安全'} description={en ? 'Three connected fields, one goal: reliable monitoring and testing for water and food safety.' : '聚焦海洋生态监测、水环境在线监测与食品安全快速检测，以自主仪器和解决方案守护水环境与食品安全。'} />
          <div className="service-grid">
            {capabilities.map(item => <div className="service-item" key={item.title}>
              <span className="badge">{en ? 'BUSINESS AREA' : item.badge}</span>
              <h3 className="pillar-title">{en ? item.titleEn : item.title}</h3>
              <p className="pillar-copy">{en ? item.text : item.text}</p>
              <Link className="text-link pillar-link" href={localeHref(item.href, locale)}>{en ? item.linkEn : item.link} <ArrowUpRight size={17} /></Link>
            </div>)}
          </div>
        </div>
      </section>

      <section className="section dark-tech-band">
        <div className="container">
          <SectionHeading label="CULTURE & MISSION" title={en ? 'Values and mission' : '企业文化与价值宗旨'} description={en ? 'Innovation, service and long-term cooperation guide our work.' : '以自主创新为动力，以勤勉服务为准则，与科研机构和行业客户长期协同。'} />
          <div className="process">
            {(en ? culture.map(([title, text]) => [title, text]) : culture).map(([title, text], i) => <div key={title}><span>0{i + 1}</span><h3>{title}</h3><p>{text}</p></div>)}
          </div>
        </div>
      </section>

      <section className="section" id="history">
        <div className="container">
          <SectionHeading label="MILESTONES" title={en ? 'Our journey' : '发展历程'} description={en ? 'From food-safety rapid testing in 2002 to marine monitoring, digital environmental management and intelligent sensing.' : '从食品安全快速检测起步，逐步形成海洋生态监测、水环境在线监测与食品安全检测的技术与产品体系。'} />
          <div className="service-grid">
            {sitandaoHistory.map(item => <div className="service-item" key={item.period}>
              <span className="badge">MILESTONE</span>
              <h3 className="pillar-title">{item.period}</h3>
              <p className="pillar-copy">{item.text}</p>
            </div>)}
          </div>
        </div>
      </section>

      <section className="section light-section">
        <div className="container">
          <SectionHeading label="ACADEMIC PARTNERS" title={en ? 'Industry–academia cooperation' : '产学研合作科研院校与机构'} description={en ? 'Long-term cooperation in marine monitoring, analytical instruments and engineering applications.' : '与国内高校、科研机构保持长期产学研合作，推动海洋监测与分析仪器技术成果转化。'} />
          <div className="service-grid">
            {partners.map(([name, nameEn, text]) => <div className="service-item" key={name}>
              <h3>{en ? nameEn : name}</h3>
              <p className="partner-copy">{text}</p>
            </div>)}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHeading locale={locale} title={en ? 'Headquarters and service network' : '公司地址与服务网络'} href={localeHref('/contact', locale)} linkText={en ? 'Contact us' : '预约来访或业务洽谈'} />
          <div className="two-col">
            <div className="service-item about-location">
              <h3 className="subheading about-location-title"><MapPin size={20} color="#0d7d6c" /> {en ? 'Company address' : '公司地址'}</h3>
              <p className="lead about-location-address">{s.address}</p>
              <p className="about-location-note">{en ? 'R&D, manufacturing, delivery and national service coordination.' : '负责研发、生产、交付及全国服务网络调度。'}</p>
            </div>
            <div className="service-item about-location">
              <h3 className="subheading about-location-title"><Phone size={20} color="#0d7d6c" /> {en ? 'Service network' : '服务网络'}</h3>
              <p className="lead about-location-address">{en ? '20+ service locations nationwide' : '全国 20 余个服务网点'}</p>
              <p className="about-location-note">{en ? sitandaoService.noteEn : sitandaoService.note}{en ? '. ' : '。'}{en ? 'National service hotline: 400-855-8955.' : '全国统一服务热线：400-855-8955。'}</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export function QualificationsPage({ locale = 'zh' }: { locale?: Locale }) {
  const t = dict(locale)
  const en = locale === 'en'
  return (
    <>
      <PageHeading locale={locale} label="HONORS & QUALIFICATIONS" title={t.qualificationsTitle} description={t.qualificationsDescription} crumbs={[{ label: t.breadcrumbAbout, href: localeHref('/about', locale) }, { label: t.qualificationsTitle }]} />
      {en && <div className="container"><p className="translation-note">{t.localeNotice}</p></div>}
      <section className="section">
        <div className="container">
          <SectionHeading label="HONORS" title={en ? 'Honours and qualifications' : '荣誉资质'} description={en ? 'Public honours and qualifications from the company portfolio.' : '公司公开资料中列示的荣誉资质。'} />
          <div className="service-grid">
            {sitandaoHonors.map(honor => <div className="service-item" key={honor.title}>
              <Image src={honor.image} alt={honor.title} width={640} height={420} style={{ width: '100%', height: 190, objectFit: 'contain', marginBottom: 16 }} />
              <h3 style={{ fontSize: 17 }}>{honor.title}</h3>
            </div>)}
          </div>
          <p className="source-note">{en ? 'Honours are listed as published in the company portfolio; certificate copies and patent lists can be requested through our contact channels.' : '以上荣誉依据公司官网公开资料列示。如需资质证书扫描件、专利清单或合作证明，请联系商务支持人员。'}</p>
        </div>
      </section>
      <section className="section light-section">
        <div className="container">
          <SectionHeading label="PARTNERS" title={en ? 'Long-term research partners' : '长期科研合作机构'} description={en ? 'The company maintains industry-academia-research cooperation with the following institutions.' : '公司与以下高校及科研机构长期保持产学研合作。'} />
          <div className="service-grid">
            {partners.map(([name, nameEn, text]) => <div className="service-item" key={name}>
              <h3>{en ? nameEn : name}</h3>
              <p className="partner-copy">{en ? text : text}</p>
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

export function ResearchPage({ locale = 'zh' }: { locale?: Locale }) {
  const t = dict(locale)
  const en = locale === 'en'
  return (
    <>
      <PageHeading locale={locale} label="RESEARCH & ENGINEERING" title={t.researchTitle} description={t.researchDescription} />
      {en && <div className="container"><p className="translation-note">{t.localeNotice}</p></div>}
      <section className="section">
        <div className="container">
          <SectionHeading label="FOUR RESEARCH DIRECTIONS" title={en ? 'Core research directions' : '四个核心研发方向'} description={en ? 'From in-situ sensors and nutrient analysis to ecological buoys and rapid food-safety testing.' : '从原位传感器、营养盐自动分析到生态监测浮标与食品安全快速检测，持续推动仪器国产化与产业化。'} />
          <div className="service-grid">
            {researchDirections.map(({ icon: Icon, badge, title, text }) => <div className="service-item" key={title}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Icon size={28} strokeWidth={1.4} color="#0d7d6c" />
                <span className="badge">{badge}</span>
              </div>
              <h3 style={{ marginTop: 14 }}>{title}</h3>
              <p style={{ marginTop: 10, lineHeight: 1.7 }}>{text}</p>
            </div>)}
          </div>
        </div>
      </section>
      <section className="focus-section">
        <div className="container focus-grid">
          <div>
            <Eyebrow>INDUSTRY–ACADEMIA COOPERATION</Eyebrow>
            <h2 style={{ fontSize: 26, lineHeight: 1.35, marginTop: 10 }}>{en ? 'Turning research into reliable monitoring instruments' : '把科研成果转化为可靠的监测仪器'}</h2>
            <p style={{ marginTop: 14, lineHeight: 1.8 }}>{en ? 'The company cooperates with Xiamen University, Zhejiang University, City University of Hong Kong, the State Key Laboratory of Marine Environmental Science and CSSC 725 Research Institute. Its instruments hold applicable-test reports, environmental-protection, verification, environmental-service, CMMI and information-security certifications.' : '公司与厦门大学、浙江大学、香港城市大学、国家海洋重点实验室及中船重工七二五所等机构长期合作，相关仪器产品取得生态环境部适用性检测报告、环保认证，通过国家海洋技术中心的检定、环境服务认证、软件成熟度 CMMI 认证和信息安全服务认证等多项能力和资质认证。'}</p>
            <div style={{ marginTop: 24 }}><Link className="text-link" href={localeHref('/products', locale)}>{en ? 'Explore instruments' : '查看全部监测仪器'} <ArrowUpRight size={18} /></Link></div>
          </div>
          <Image src="/spaq/media/859ab7684cc205.webp" alt={en ? 'iSEA underway nutrient analyser' : 'iSEA 走航式海水营养盐自动分析仪'} width={1100} height={700} style={{ width: '100%', height: 'auto', borderRadius: 8, boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }} />
        </div>
      </section>
      <section className="section">
        <div className="container">
          <SectionHeading label="FROM RESEARCH TO APPLICATION" title={en ? 'From technology to application' : '从技术研发到工程应用'} description={en ? 'Independent research, open cooperation and verifiable quality support every instrument we deliver.' : '自主研发、开放合作与规范验证共同支撑仪器的工程化应用。'} />
          <div className="process">
            {deliverySteps.map(([title, text], i) => <div key={title}><span>0{i + 1}</span><h3>{title}</h3><p>{text}</p></div>)}
          </div>
        </div>
      </section>
      <ContactBand locale={locale} title={en ? 'Looking for a monitoring or testing partnership?' : '有海洋监测或食品安全检测需求？'} description={en ? 'Tell us your application, matrix and monitoring parameters; our engineers will help with instrument selection and system design.' : '请告诉我们应用场景、样品基质和监测参数，我们的技术团队将协助您完成仪器选型与系统方案设计。'} />
    </>
  )
}

export async function SupportPage({ query, locale = 'zh' }: { query: Query; locale?: Locale }) {
  const t = dict(locale)
  const en = locale === 'en'
  const { products: rawProducts } = await getCatalog()
  const products = rawProducts.map(p => localizeProduct(p, locale))
  const term = value(query, 'q').trim().toLowerCase()
  const productRows = products.filter(p => !term || `${p.title} ${p.model || ''}`.toLowerCase().includes(term))
  const docs = targetDocuments.filter(doc => !term || `${doc.title} ${doc.description} ${doc.fileLabel}`.toLowerCase().includes(term))
  const documentCount = productRows.length + docs.length

  return (
    <>
      <PageHeading locale={locale} label="PROFESSIONAL SERVICES & SUPPORT" title={t.supportTitle} description={t.supportDescription} />
      <section className="section">
        <div className="container">
          <SectionHeading label="SERVICE NETWORK" title={en ? 'Nationwide service and support' : '全国服务网络与技术支持'} description={sitandaoService.paragraphs[0]} />
          <div className="service-grid">
            {serviceCards.map(([title, text, href, link]) => <div className="service-item" key={title}>
              <h3>{en ? title : title}</h3>
              <p className="support-copy">{text}</p>
              {href.startsWith('tel:') ? <a className="text-link support-link" href={href}>{link} <ArrowUpRight size={17} /></a> : <Link className="text-link support-link" href={localeHref(href, locale)}>{link} <ArrowUpRight size={17} /></Link>}
            </div>)}
          </div>
          <figure className="support-flow"><Image src={sitandaoService.flowImage} alt={en ? 'Service flow' : '斯坦道服务流程'} width={1919} height={738} style={{ width: '100%', height: 'auto' }} /></figure>
        </div>
      </section>

      <section className="section light-section">
        <div className="container">
          <SectionHeading label="DOCUMENTS & SPECIFICATIONS" title={en ? 'Downloads and specification requests' : '资料下载与产品技术规格'} description={en ? 'Download product introductions or request product specification sheets from our team.' : '下载产品介绍资料，或按具体产品向技术团队索取规格书与配置说明。'} />
          <form action={localeHref('/support', locale)} className="search-form">
            <div className="search-input"><input name="q" placeholder={t.supportSearchPlaceholder} aria-label={t.supportSearchAria} defaultValue={value(query, 'q')} maxLength={100} className="support-search-input" /></div>
            <Button type="submit">{t.supportSearchButton}</Button>
          </form>
          <div className="results-bar"><span>{en ? `${documentCount} documents and products` : `共 ${documentCount} 项资料与产品`}</span></div>
          <div className="download-list support-downloads">
            {docs.map(doc => <div key={`doc-${doc.slug}`}>
              <div>
                <h3><a href={doc.file} download>{doc.title}</a></h3>
                <p>{doc.description}</p>
              </div>
              <a className="text-link" href={doc.file} download>{en ? 'Download' : '下载资料'} <ArrowUpRight size={16} /></a>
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
        {s.partnerName && <p className="source-note" lang={en ? 'zh-CN' : undefined}>{s.partnerName}</p>}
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
  const s = settingsForLocale(await getSettings(), locale)
  return <>
    <PageHeading locale={locale} label="PRIVACY" title={t.privacyTitle} description={t.privacyDescription} />
    <section className="section"><div className="container article-layout">
      <p className="legal-effective">{en ? 'Operator: Xiamen Standards Scientific Instruments Co., Ltd.' : `运营主体：${s.companyName}`}</p>
      <TextSections sections={en ? privacySectionsEn : privacySections} locale={locale} />
    </div></section>
  </>
}
