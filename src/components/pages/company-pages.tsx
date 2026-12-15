import Image from 'next/image'
import Link from 'next/link'
import { Suspense } from 'react'
import { ArrowUpRight, FlaskConical, MapPin, Mail, Phone, Workflow, Wrench } from 'lucide-react'
import { getCatalog, getSettings } from '@/lib/catalog'
import { company, companyEn } from '@/lib/constants'
import { dict, localeHref, type Locale } from '@/lib/i18n'
import { ContactBand, Eyebrow, PageHeading, SectionHeading, TextSections } from '../site'
import { Button } from '../ui/button'
import { InquiryForm } from '../inquiry-form'
import { ResearchSpectrumStage } from '../research-spectrum-stage'
import { value, type Query } from './catalog-pages'
import { schoolGuideEntry } from './school-kitchen-guide'
import { matchesSearch } from '@/lib/bilingual-search'
import { aboutEn, privacyEn, qualificationsEn, researchEn } from '@/data/content-en/pages'
import { localizeProduct } from '@/lib/content-i18n'
import { settingsForLocale } from '@/lib/settings-presentation'
import { inquiryConfigured } from '@/lib/inquiry-config'
import { normalizeInquiryMode } from '@/lib/inquiry-modes'
import { inquirySubject } from '@/lib/inquiry-subject'

export async function AboutPage({ locale = 'zh' }: { locale?: Locale }) {
  const t = dict(locale)
  const en = locale === 'en'
  const s = settingsForLocale(await getSettings(), locale)
  return (
    <div className="about-simple">
      <PageHeading
        locale={locale}
        label="ABOUT US"
        title={t.aboutTitle}
        description={t.aboutDescription}
      />
      <section className="section">
        <div className="container about-intro">
          <Image src="/images/building.webp" alt="中合众科技研发与运营中心" width={900} height={600} priority />
          <div>
            <span className="badge">{en ? aboutEn.badge : '公司介绍 · 01'}</span>
            <h2 className="section-subtitle about-heading">{en ? aboutEn.heading : '数字科技 铸就未来'}</h2>
            {(en ? aboutEn.intro : [
              '厦门中合众科技有限公司（ZHZ Tech）聚焦科技创新与产业赋能，是国家高新技术企业、厦门市第十五批“双百计划”领军型创业人才企业、厦门市重点科技项目“氢能高时空分辨监测技术研究及产业化”牵头单位、上海第二工业大学教学实习基地。',
              '公司秉承“数字科技铸就未来”理念，以卓越的软件研发能力、精准的分析检测技术、丰富的行业实战经验与成熟的供应链体系，坚持以数字技术赋能农业、助力公安环食药侦与检察院公益诉讼现场智能办案、提供即时高灵敏分析检测与全周期工程服务。',
            ]).map(text => <p className="lead" key={text.slice(0, 8)}>{text}</p>)}
            <div className="button-row about-actions">
              <Button asChild>
                <Link href={localeHref("/about/qualifications", locale)}>
                  {en ? aboutEn.buttonQualifications : '查看荣誉资质与产学研合作'} <ArrowUpRight size={17} />
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link href={localeHref("/research", locale)}>{en ? aboutEn.buttonResearch : '了解技术与研发体系'}</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="section light-section">
        <div className="container">
          <SectionHeading
            label={aboutEn.pillarsLabel}
            title={en ? aboutEn.pillarsTitle : "三大战略业务赋能板块"}
            description={en ? aboutEn.pillarsDescription : "基于原官网核心业务架构，中合众深耕数字公安、数字农业与行业AI智能体，推动行业监管现代化与智能化。"}
          />
          <div className="service-grid">
            <div className="service-item">
              <span className="badge">{en ? aboutEn.pillars[0].badge : '业务方向一'}</span>
              <h3 className="pillar-title">{en ? aboutEn.pillars[0].title : '数字公安 · 守护食药环安全最后防线'}</h3>
              <p className="pillar-copy">
                {en ? aboutEn.pillars[0].paragraphs[0] : '基于数字公安和 AI 智能研判系统，打造智能监管环食药综合平台，深度融合先进精准的刑事技术检测手段与专业化执法办案程序。'}
              </p>
              <p className="pillar-copy pillar-copy--muted">
                {en ? aboutEn.pillars[0].paragraphs[1] : '实现环食药侦食品药品、生物安全、生态环境、知识产权、森林资源的全方位保障，将公安环食药检测推向专业化、规范化、准确化、精细化的方向。现已成功应用于公安院校以及省、市、县（区）各级实战单位。'}
              </p>
              <Link className="text-link pillar-link" href={localeHref("/solutions/public-security", locale)}>
                {en ? aboutEn.pillars[0].linkLabel : '查看环食药侦解决方案'} <ArrowUpRight size={17} />
              </Link>
            </div>

            <div className="service-item">
              <span className="badge">{en ? aboutEn.pillars[1].badge : '业务方向二'}</span>
              <h3 className="pillar-title">{en ? aboutEn.pillars[1].title : '数字农业 · 驱动智慧农业全链条闭环'}</h3>
              <p className="pillar-copy">
                {en ? aboutEn.pillars[1].paragraphs[0] : '基于数字农业，打造智慧农业全链条解决方案。已开发并成功规模化落地农事记录（农业一品一码）、智慧综合执法、农资保障、农业质量安全监管平台。'}
              </p>
              <p className="pillar-copy pillar-copy--muted">
                {en ? aboutEn.pillars[1].paragraphs[1] : '实现区域模式、产品创新及方案效益的真正落地，支撑区域农业安全、推动农产品安全，助力乡村振兴。目前厦门农事记录平台已全域成功运行，并在农业农村部作全国经验推广。'}
              </p>
              <Link className="text-link pillar-link" href={localeHref("/solutions/agricultural-enforcement", locale)}>
                {en ? aboutEn.pillars[1].linkLabel : '查看数字农业解决方案'} <ArrowUpRight size={17} />
              </Link>
            </div>

            <div className="service-item">
              <span className="badge">{en ? aboutEn.pillars[2].badge : '业务方向三'}</span>
              <h3 className="pillar-title">{en ? aboutEn.pillars[2].title : 'AI智能体 · 构建跨行业智慧监管体系'}</h3>
              <p className="pillar-copy">
                {en ? aboutEn.pillars[2].paragraphs[0] : '基于 AI 智能体技术，构建智慧监管体系。结合先进的智能检测手段、高精度分析算法和自动化决策模型，致力于全面提升监管效能与安全系数。'}
              </p>
              <p className="pillar-copy pillar-copy--muted">
                {en ? aboutEn.pillars[2].paragraphs[1] : 'AI 智能体已在政府监管、医疗健康、环境监测等多个关键领域应用并取得显著成效，成为智能化发展的重要支撑。通过推动行业监管现代化与智能化，为经济社会的可持续发展贡献坚实科技力量。'}
              </p>
              <Link className="text-link pillar-link" href={localeHref("/products/category/digital-platforms", locale)}>
                {en ? aboutEn.pillars[2].linkLabel : '了解数字化平台与智能体'} <ArrowUpRight size={17} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section dark-tech-band">
        <div className="container">
          <SectionHeading
            label="CULTURE & MISSION"
            title={en ? aboutEn.cultureTitle : "企业文化与价值宗旨"}
            description={en ? aboutEn.cultureDescription : "以科技报国为初心，以严谨务实为底线，持续攻关底层核心精密检测技术。"}
          />
          <div className="process">
            {(en ? aboutEn.culture : [
              ['核心理念', '数字科技 铸就未来：以数字化与智能化技术连接现场检验与后端决策。'],
              ['企业使命', '让每一次检测更精准，让每一宗线索更透明，守护人民生命健康与生态底线。'],
              ['技术准则', '严谨验证，求真务实：每一项设备选型与算法设计均源自真实工况实测检验。'],
              ['协作愿景', '产学研用深度协同：携手中科院、顶尖高校及实战一线，推动前沿科研成果落地转化。']
            ]).map(([title, text], i) => (
              <div key={title}>
                <span>0{i + 1}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section light-section">
        <div className="container">
          <SectionHeading
            label="ACADEMIC PARTNERS"
            title={en ? aboutEn.partnersTitle : "产学研合作科研院校"}
            description={en ? aboutEn.partnersDescription : "公司与国内顶尖科研机构及高等院校建立长期稳定的产学研合作与实训机制。"}
          />
          <div className="service-grid">
            {(en ? aboutEn.partners : [
              { name: '中国科学院', desc: '依托中国科学院厦门稀土材料研究所建立联合实验室，攻克微型化光电探测、先进材料与氢能监测技术。' },
              { name: '厦门大学', desc: '围绕现代分析科学、化学计量学算法与光谱质谱前沿交叉学科开展产学研联合攻坚。' },
              { name: '福州大学', desc: '深度开展环境感知传感、工业过程在线监控与嵌入式系统工程化转化合作。' },
              { name: '福建警察学院', desc: '共建实战教学实训基地，推进刑事技术现场勘查取证与食药环数字化侦查人才培养。' }
            ]).map(item => (
              <div className="service-item" key={item.name}>
                <h3>{item.name}</h3>
                <p className="partner-copy">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHeading locale={locale} title={en ? aboutEn.locationsTitle : "运营中心与实验基地"} href={localeHref("/contact", locale)} linkText={en ? aboutEn.locationsLinkText : "预约来访或业务洽谈"} />
          <div className="two-col">
            <div className="service-item about-location">
              <h3 className="subheading about-location-title">
                <MapPin size={20} color="#0d7d6c" /> {en ? aboutEn.locations[0].title : "运营中心（商务洽谈与研发）"}
              </h3>
              <p className="lead about-location-address">{s.address}</p>
              <p className="about-location-note">{en ? aboutEn.locations[0].note : '负责软件系统研发、数字中台开发、商务运营及全国营销网络调度。'}</p>
            </div>
            <div className="service-item about-location">
              <h3 className="subheading about-location-title">
                <FlaskConical size={20} color="#0d7d6c" /> {en ? aboutEn.locations[1].title : "实验中心（联合实验室与精密仪器）"}
              </h3>
              <p className="lead about-location-address">{s.labAddress}</p>
              <p className="about-location-note">{en ? aboutEn.locations[1].note : '依托中科院稀土材料研究所，开展高精质谱分析、光学标定、样品理化测试与方法学验证。'}</p>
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
      <PageHeading
        locale={locale}
        label="HONORS & QUALIFICATIONS"
        title={t.qualificationsTitle}
        description={t.qualificationsDescription}
        crumbs={[{ label: t.breadcrumbAbout, href: localeHref('/about', locale) }, { label: t.qualificationsTitle }]}
      />
      <section className="section">
        <div className="container qualification-list">
          {(en ? qualificationsEn.intro : [
            ['国家高新技术企业', '经国家高新技术企业认定管理机构严格评定，在智能分析检测装备、微型光电传感器及行业监管数字平台领域具备自主知识产权与核心研发转化实力。'],
            ['厦门市第十五批“双百计划”企业', '入选厦门市引进高层次人才“双百计划”领军型创业人才企业，享受政府重大专项资金与高层次创新平台支持。'],
            ['厦门市重点科技项目牵头单位', '作为第一牵头单位，承担厦门市重点科技专项“氢能高时空分辨监测技术研究及产业化”，攻关国家清洁能源与氢安全关键核心检测技术。'],
            ['上海第二工业大学教学实习基地', '与上海第二工业大学建立紧密校企合作，设立教学实习基地，联合培育分析仪器工程、计算机测控与物联网高端技术人才。']
          ]).map(([title, text]) => (
            <div key={title} className="qualification-item">
              <h2>{title}</h2>
              <p className="qualification-copy">{text}</p>
            </div>
          ))}
          <p className="source-note qualification-source">
            {en ? qualificationsEn.sourceNote : "以上依据公司原官网公开资质及政府主管部门正式立项认定批文列示。如需调取资质证书扫描件、专利清单或合作证明，请联系商务支持人员。"}
          </p>
        </div>
      </section>

      <section className="section light-section">
        <div className="container">
          <SectionHeading
            label="PARTNERS"
            title={en ? qualificationsEn.partnersTitle : "战略科研合作院校机构"}
            description={en ? qualificationsEn.partnersDescription : "中合众积极深化产学研融合，携手一流院所筑牢高精尖科技基石。"}
          />
          <div className="service-grid">
            {(en ? qualificationsEn.partners : [
              ['中国科学院', '联合设立高精尖光谱质谱与新型传感研发基地，依托中科院稀土材料研究所开展关键光电检测元器件联合研发。'],
              ['厦门大学', '结合厦大化学化工与生命科学顶尖学科优势，共研现场复杂基质样品前处理与超灵敏定性定量方法学。'],
              ['福建警察学院', '共建食药环犯罪侦查与痕量证据提取实验室，针对警务一线勘验难题定向研发便携取证装备与研判软件。'],
              ['上海第二工业大学', '建设校企联合教学实习基地与工程化转化中心，推进物联网软硬件系统集成及产业化。']
            ]).map(([name, desc]) => (
              <div className="service-item" key={name}>
                <h3>{name}</h3>
                <p className="partner-copy">{desc}</p>
              </div>
            ))}
          </div>
          <div className="button-row qualification-actions">
            <Button asChild>
              <Link href={localeHref("/contact", locale) + "?subject=" + encodeURIComponent("获取企业资质与产学研资料")}>
                {en ? qualificationsEn.buttonContact : "咨询相关资料"} <ArrowUpRight size={17} />
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href={localeHref("/research", locale)}>{en ? qualificationsEn.buttonResearch : "前往技术与研发板块"}</Link>
            </Button>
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
      <PageHeading
        locale={locale}
        label="RESEARCH & ENGINEERING"
        title={t.researchTitle}
        description={t.researchDescription}
      />
      <ResearchSpectrumStage locale={locale} />
      <section className="section">
        <div className="container">
          <SectionHeading
            label="FOUR CORE PLATFORMS"
            title={en ? researchEn.platformsTitle : "四大核心自主研发技术平台"}
            description={en ? researchEn.platformsDescription : "坚持从底层物理原理、光机电结构到智能解析算法全链条自主掌控。"}
          />
          <div className="service-grid">
            {(en ? [
              {
                icon: FlaskConical,
                title: researchEn.platforms[0].title,
                badge: researchEn.platforms[0].badge,
                text: researchEn.platforms[0].text,
              },
              {
                icon: FlaskConical,
                title: researchEn.platforms[1].title,
                badge: researchEn.platforms[1].badge,
                text: researchEn.platforms[1].text,
              },
              {
                icon: Wrench,
                title: researchEn.platforms[2].title,
                badge: researchEn.platforms[2].badge,
                text: researchEn.platforms[2].text,
              },
              {
                icon: Workflow,
                title: researchEn.platforms[3].title,
                badge: researchEn.platforms[3].badge,
                text: researchEn.platforms[3].text,
              }
            ] : [
              {
                icon: FlaskConical,
                title: '飞行时间质谱技术 (TOF-MS)',
                badge: '在线微量痕量突破',
                text: '涵盖质子转移反应飞行时间质谱（PTR-TOF MS）与紫外光致单光子电离质谱（UVP-TOF MS）。实现 pptv 级挥发性有机化合物（VOCs）秒级直接进样分析，无需繁琐前处理，广泛赋能工业废气连续监测与人体呼气涉毒筛查。'
              },
              {
                icon: FlaskConical,
                title: '多光谱微型光电快检技术',
                badge: '高集成现场筛查',
                text: '深度集成便携拉曼光谱分子指纹定性、全光谱多通道吸光度测量及胶体金高精度定量判读算法。体积小巧抗震耐摔，实现对食品农兽药残留、违禁添加物及环境水体数百项理化指标的野外分钟级判读。'
              },
              {
                icon: Wrench,
                title: '工业近红外在线过程分析',
                badge: '工业级抗光扰锁相',
                text: '自研 ZHZIR-OL-Pro 在线近红外光谱系统，采用制冷单波长 InGaAs 探测器、光学精密斩波与锁相放大算法，配合双波长参比动态校准。彻底屏蔽车间强照明干扰与物料温度波动，满足 7×24 小时连续在线无损监控。'
              },
              {
                icon: Workflow,
                title: '端-云协同智能物联与信创中台',
                badge: '全业务数字化闭环',
                text: '研发覆盖安卓移动端无网离线检测作业、微信小程序轻量交互及政法/农业监管大数据可视化中台。集成二维码区块链防伪存证、多维研判算法，全面适配国产操作系统与信创安全标准。'
              }
            ]).map(({ icon: Icon, title, badge, text }) => (
              <div className="service-item" key={title}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Icon size={28} strokeWidth={1.4} color="#0d7d6c" />
                  <span className="badge">{badge}</span>
                </div>
                <h3 style={{ marginTop: 14 }}>{title}</h3>
                <p style={{ marginTop: 10, lineHeight: 1.7 }}>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="focus-section">
        <div className="container focus-grid">
          <div>
            <Eyebrow>KEY GOVERNMENT RESEARCH PROJECT</Eyebrow>
            <h2 style={{ fontSize: 26, lineHeight: 1.35, marginTop: 10 }}>
              {en ? researchEn.projectTitle : <>牵头厦门市重点科技专项：<br />氢能高时空分辨监测技术研究及产业化</>}
            </h2>
            <p style={{ marginTop: 14, lineHeight: 1.8 }}>
              {en ? researchEn.projectParagraphs[0] : "氢能作为国家“双碳”战略的关键二次清洁能源，具有易燃易爆且分子微小的物理特性，极易在管道、加氢站高压容器处产生微漏。传统电化学传感器响应慢、寿命短、易中毒失效。"}
            </p>
            <p style={{ marginTop: 10, lineHeight: 1.8 }}>
              {en ? researchEn.projectParagraphs[1] : "中合众科技作为项目第一牵头单位，联合中国科学院厦门稀土材料研究所与上海第二工业大学，攻克微型化光电检测、宽温区环境补偿与复杂气相抗干扰关键算法，实现毫秒级超快响应与极高灵敏度，推动工业防爆级整机装备自主可控。"}
            </p>
            <div style={{ marginTop: 24 }}>
              <Link className="text-link" href={localeHref("/cases/hydrogen-monitoring-research", locale)}>
                {en ? researchEn.projectLink : "查看重大课题方向详细资料"} <ArrowUpRight size={18} />
              </Link>
            </div>
          </div>
          <Image
            src="/images/building.webp"
            alt="中合众重点科研项目展示"
            width={1100}
            height={500}
            style={{ width: '100%', height: 'auto', borderRadius: 8, boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}
          />
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHeading
            label="VERIFICATION & STANDARDS"
            title={en ? researchEn.verificationTitle : "严格遵循先验证、后部署的工程交付准则"}
            description={en ? researchEn.verificationDescription : "每一项设备选型、光路参数与数据协议，均经过全流程严苛标准化验证。"}
          />
          <div className="process">
            {(en ? researchEn.verification : [
              ['真实工况评估', '深入田间地头、查缉卡口、车间管网，模拟现场温湿度、振动与电磁环境干扰。'],
              ['方法学与标定', '在联合实验室完成检出限、线性动态范围、加标回收率及交叉抗干扰实验标定。'],
              ['软硬件联调压测', '贯通设备通信协议、加密传输通道与业务审批流，开展 7×24 小时极限高负荷稳定性测试。'],
              ['标准作业交付', '提供规范完备的 SOP 作业指导书、人员操作认证培训及全生命周期计量运维支持。']
            ]).map(([title, text], i) => (
              <div key={title}>
                <span>0{i + 1}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <ContactBand
        locale={locale}
        title={en ? 'Looking for joint development of advanced analytical technology?' : '有前沿分析技术或定制装备联合攻关需求？'}
        description={en ? 'From sample matrix and detection limits to system integration, our engineering team is ready to help.' : '从样品基质、检出限指标到系统集成方案，中合众技术团队随时为您提供专业解答与工程评估。'}
      />
    </>
  )
}


const servicesEn: Record<string, [string, string]> = {
  '软件开发与数字定制': ['Software & digital customisation', 'Tailored mini-programs, offline Android apps and supervision dashboards, deployable on-premises.'],
  '硬件集成与特种改造': ['Hardware integration & retrofit', 'Modular rapid-testing kits, mobile laboratory vehicles and third-party sensor / PLC integration.'],
  '委托筛查与应急检测': ['Commissioned screening', 'On-site pesticide, veterinary drug and adulterant screening, plus event and emergency support.'],
  '培训认证与计量运维': ['Training, certification & maintenance', 'Operator SOP training, consumables supply, periodic calibration and life-cycle support.'],
}

export async function SupportPage({ query, locale = 'zh' }: { query: Query; locale?: Locale }) {
  const t = dict(locale)
  const en = locale === 'en'
  const { products: rawProducts } = await getCatalog()
  const products = rawProducts.map(p => localizeProduct(p, locale))
  const term = value(query, 'q').trim().toLowerCase()
  const productRows = products.filter(p => !term || `${p.title} ${p.model}`.toLowerCase().includes(term))
  const schoolGuide = schoolGuideEntry(locale)
  const showGuide = !term || matchesSearch(schoolGuide.searchText, term)
  const documentCount = productRows.length + Number(showGuide)

  return (
    <>
      <PageHeading
        locale={locale}
        label="PROFESSIONAL SERVICES & SUPPORT"
        title={t.supportTitle}
        description={t.supportDescription}
      />

      <section className="section">
        <div className="container">
          <SectionHeading locale={locale} label="OUR SERVICES" title={en ? 'Turnkey engineering services' : '全链条专业化工程服务'} description={en ? 'Beyond analytical instruments, we deliver turnkey engineering services on the front line.' : '中合众不仅提供高品质分析仪器，更提供深入行业一线的交钥匙工程服务。'} />
          <div className="service-grid">
            {[
              ['软件开发与数字定制', '根据用户特定监管流程量身定制：包括涉农/涉警微信小程序轻量交互、移动安卓端无网络离线作业APP、大数据监管指挥中心可视化大屏，支持私有化云部署与信创环境。', 'solution'],
              ['硬件集成与特种改造', '提供现场多合一快检箱模块化集成、车载移动检测实验室（依维柯/大通/轻卡）整车管路电路改装、第三方传感器与工业 PLC 总线协议互通调试服务。', 'product'],
              ['委托筛查与应急检测', '面向企事业单位及监管部门提供农药残留、兽药残留、非法添加物现场抽样快筛服务，以及重大赛事活动食安保障、突发火灾与环境异常气体应急初筛支援。', 'support'],
              ['培训认证与计量运维', '提供一线操作人员标准化 SOP 手把手培训与考评认证、原厂专用试剂耗材供应链常年保供、精密仪器定期波长光强校准、标定及终身技术支持。', 'support']
            ].map(([title, text, intent]) => {
              const [localTitle, localText] = en ? (servicesEn[title] || [title, text]) : [title, text]
              return (
                <div className="service-item" key={title}>
                  <h3>{localTitle}</h3>
                  <p className="support-copy">{localText}</p>
                  <Link className="text-link support-link" href={localeHref("/contact", locale) + "?intent=" + intent}>
                    {en ? 'Ask about this service' : '咨询该项服务'} <ArrowUpRight size={17} />
                  </Link>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <section className="section light-section">
        <div className="container">
          <SectionHeading
            locale={locale}
            label="SPECIFICATIONS & GUIDES"
            title={en ? 'Operation guides & specification requests' : '实操指南与产品技术规格咨询'}
            description={en ? 'Browse front-line operation guides or request official technical specification sheets and calibration documents from our engineers.' : '查阅一线标准化作业指南，或按具体型号向技术团队索取正式技术规格书、检出限清单与计量校准资料。'}
          />
          <form action={localeHref("/support", locale)} className="search-form">
            <div className="search-input">
              <input
                name="q"
                placeholder={t.supportSearchPlaceholder}
                aria-label={t.supportSearchAria}
                defaultValue={value(query, 'q')}
                maxLength={100}
                className="support-search-input"
              />
            </div>
            <Button type="submit">{t.supportSearchButton}</Button>
          </form>
          <div className="results-bar"><span>{en ? `${documentCount} items` : `共 ${documentCount} 项产品与指南`}</span></div>

          <div className="download-list support-downloads">
            {showGuide && <div><div><h3>{schoolGuide.title}</h3><p>{schoolGuide.description}</p></div><Link className="text-link" href={schoolGuide.href}>{en ? 'Read guide' : '阅读指南'} <ArrowUpRight size={17} /></Link></div>}
            {productRows.map(p => {
              const askSpecHref = `${localeHref('/contact', locale)}?intent=product&mode=quote&subject=${encodeURIComponent((en ? 'Specification request: ' : '索取技术规格书：') + inquirySubject(p))}&from=${encodeURIComponent(localeHref('/support', locale))}#inquiry-form`
              return (
                <div key={`product-${p.id}`}>
                  <div>
                    <h3><Link href={localeHref(`/products/${p.slug}`, locale)}>{p.title}</Link></h3>
                    <p>{p.model ? t.supportModelPrefix + p.model + ' · ' : ''}{en ? 'Request official specification sheet & configuration' : '联系技术顾问获取正式规格书与配置方案'}</p>
                  </div>
                  <Link
                    className="text-link"
                    href={askSpecHref}
                  >
                    {t.requestSpec} <ArrowUpRight size={16} />
                  </Link>
                </div>
              )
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
  const subject = value(params, 'subject')
  const intent = value(params, 'intent')
  const mode = normalizeInquiryMode(value(params, 'mode'))
  return <InquiryForm schoolContext={value(params, 'context') === 'school'} sourcePage={value(params, 'from')} key={`${locale}:${mode}:${subject}:${intent}`} locale={locale} mode={mode} subject={subject} intent={intent} phone={phone} email={email} available={available && inquiryConfigured()} />
}

export async function ContactPage({ query, locale = 'zh' }: { query: Promise<Query>; locale?: Locale }) {
  const t = dict(locale)
  const en = locale === 'en'
  const s = settingsForLocale(await getSettings(), locale)
  const phone = s.phone
  const email = s.email
  const address = s.address
  const lab = s.labAddress
  return <>
    <PageHeading locale={locale} label="CONTACT US" title={t.contactTitle} description={t.contactDescription} />
    <section className="section"><div className="container contact-layout">
      <div className="contact-details">
        <h2>{s.companyName}</h2>
        {phone && <div className="contact-method"><Phone size={23} /><div><strong>{t.contactPhone}</strong><a href={`tel:${phone}`}>{phone}</a></div></div>}
        {email && <div className="contact-method"><Mail size={23} /><div><strong>{t.contactEmail}</strong><a href={`mailto:${email}`}>{email}</a></div></div>}
        {address && <div className="contact-method"><MapPin size={23} /><div><strong>{t.contactOffice}</strong><p>{address}</p></div></div>}
        {lab && <div className="contact-method"><FlaskConical size={23} /><div><strong>{t.contactLab}</strong><p>{lab}</p></div></div>}
        <p className="source-note">{t.contactVisitNote}</p>
      </div>
      <div className="contact-inquiry">
        <Suspense fallback={<div id="inquiry-form" className="inquiry-form contact-inquiry-loading">
          <h2>{t.formTitle}</h2>
          <noscript><p>{en ? 'Enable JavaScript to open the enquiry form, or use the contact details on this page.' : '启用 JavaScript 可打开咨询表单，也可通过本页电话或邮箱联系我们。'}</p></noscript>
          <div className="contact-inquiry-skeleton" aria-hidden="true"><span /><span /><span /></div>
        </div>}>
          <ContactInquiry query={query} locale={locale} phone={phone} email={email} available={s.status !== 'unavailable'} />
        </Suspense>
      </div>
    </div></section>
  </>
}
export async function PrivacyPage({ locale = 'zh' }: { locale?: Locale }) { const s = settingsForLocale(await getSettings(), locale); const t = dict(locale); const en = locale === 'en'; return <><PageHeading locale={locale} label="PRIVACY" title={t.privacyTitle} description={t.privacyDescription} /><section className="section"><div className="container article-layout"><p className="legal-effective">{en ? 'Effective date: December 1, 2026 | Operator: Xiamen Zhonghezhong Technology Co., Ltd.' : `生效日期：2026 年 12 月 1 日｜运营主体：厦门中合众科技有限公司｜联系邮箱：${s.email}`}</p><TextSections sections={(en ? privacyEn.map(section => ({ ...section, text: section.text.replaceAll(company.email, s.email).replaceAll(company.phone, s.phone).replaceAll(companyEn.phone, s.phone) })) : [{ heading: '收集哪些信息', text: '在咨询表单中，我们收集您主动提供的姓名、联系方式、单位（选填）、需求类型、关注的产品或方案，以及需求说明。系统同时记录提交时间、需求编号和来源页面。为限制异常请求，系统使用经服务器密钥处理的网络地址摘要；不在咨询记录中保存原始IP地址。' }, { heading: '如何使用', text: '上述信息用于确认需求、安排业务或技术人员联系和跟进处理。表单不会向网站公众展示。获授权的工作人员可在后台处理咨询。若启用外部通知服务，通知默认仅包含需求编号、类型及关注主题，不传递联系人和完整需求正文。' }, { heading: '保存与删除', text: '咨询信息保存于网站运营方配置的数据库中。运营人员应按照实现咨询目的所必需的最短期限定期审查和清理。您可通过本页联系方式请求查询、更正或删除您提交的信息；我们可能需要核实身份与相关需求编号。' }, { heading: '服务提供商、存储地区与期限', text: process.env.PRIVACY_INFRASTRUCTURE_ZH?.trim() || '如需了解本网站使用的托管与数据存储服务商、咨询信息的存储地区及保存期限，请通过下方联系方式向厦门中合众科技有限公司查询。' }, { heading: '浏览器存储与内容', text: '公共页面不加载第三方广告或行为追踪脚本；如启用无 Cookie 的访问统计，记录页面访问及校园专题浏览、设备查看、咨询开始和回执成功的次数。统计事件不含姓名、电话、留言或回执编号。管理后台登录需要身份验证Cookie，以维持工作人员登录状态。页面图片与文件由本站或运营方配置的文件存储提供。' }, { heading: '联系与提醒', text: `如有个人信息相关请求，请联系 ${s.email} 或 ${s.phone}。请勿通过官网表单提交国家秘密、涉案敏感资料、身份证件影像、健康资料或其他与咨询目的无关的信息。` }])} /></div></section></> }
