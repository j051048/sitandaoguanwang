import { sitandaoHistory, sitandaoHonors, sitandaoProfile, sitandaoService } from '@/lib/sitandao'
import { termsContent } from './terms'

/**
 * Defaults for editable page content. The CMS globals in `src/cms/page-content.ts`
 * mirror these fields; `getPageContent` overlays saved CMS values on top.
 * They stay in code so the site renders before the database is reachable and
 * so a fresh database can be seeded with the original copy.
 */

export type HomeMilestone = {
  year: string
  titleZh: string
  titleEn: string
  detailZh: string
  detailEn: string
}

export type HomeStrength = {
  valueZh: string
  valueEn: string
  titleZh: string
  titleEn: string
  detailZh: string
  detailEn: string
}

export type HomePageContent = {
  seoTitle: string
  seoDescription: string
  heroImage: string
  heroImageAltZh: string
  heroImageAltEn: string
  heroTrustZh: string
  heroTrustEn: string
  heroTitleZh: string
  heroTitleEn: string
  heroDescriptionZh: string
  heroDescriptionEn: string
  heroPrimaryLabelZh: string
  heroPrimaryLabelEn: string
  heroPrimaryHref: string
  heroSecondaryLabelZh: string
  heroSecondaryLabelEn: string
  heroSecondaryHref: string
  heroSpotlightLabelZh: string
  heroSpotlightLabelEn: string
  heroSpotlightTextZh: string
  heroSpotlightTextEn: string
  heroSpotlightHref: string
  applicationsTitleZh: string
  applicationsTitleEn: string
  applicationsBrowseHeadingZh: string
  applicationsBrowseHeadingEn: string
  applicationsEmptyZh: string
  applicationsEmptyEn: string
  capabilitiesTitleZh: string
  capabilitiesTitleEn: string
  capabilitiesIntroZh: string
  capabilitiesIntroEn: string
  milestones: HomeMilestone[]
  strengths: HomeStrength[]
  productsTitleZh: string
  productsTitleEn: string
  productsLinkZh: string
  productsLinkEn: string
  casesTitleZh: string
  casesTitleEn: string
  casesLinkZh: string
  casesLinkEn: string
  featuredCaseSlugs: string[]
  aboutTitleZh: string
  aboutTitleEn: string
  aboutImage: string
  aboutImageAltZh: string
  aboutImageAltEn: string
  aboutCopyZh: string
  aboutCopyEn: string
  credentials: { textZh: string; textEn: string }[]
  credentialsLinkZh: string
  credentialsLinkEn: string
  companyLinkZh: string
  companyLinkEn: string
  qrImage: string
  qrTitleZh: string
  qrTitleEn: string
  qrNoteZh: string
  qrNoteEn: string
  contactTitleZh: string
  contactTitleEn: string
  contactDescriptionZh: string
  contactDescriptionEn: string
  contactButtonZh: string
  contactButtonEn: string
  contactHref: string
  internationalTitle: string
  internationalText: string
}

export type AboutCapability = {
  titleZh: string
  titleEn: string
  text: string
  href: string
  linkZh: string
  linkEn: string
}

export type AboutPageContent = {
  profileImage: string
  profileImageAltZh: string
  profileImageAltEn: string
  profileHeadingZh: string
  profileHeadingEn: string
  profileZh: string[]
  profileEn: string[]
  coreTitleZh: string
  coreTitleEn: string
  coreDescriptionZh: string
  coreDescriptionEn: string
  capabilities: AboutCapability[]
  cultureTitleZh: string
  cultureTitleEn: string
  cultureDescriptionZh: string
  cultureDescriptionEn: string
  culture: { title: string; text: string }[]
  historyTitleZh: string
  historyTitleEn: string
  historyDescriptionZh: string
  historyDescriptionEn: string
  history: { period: string; text: string }[]
  partnersTitleZh: string
  partnersTitleEn: string
  partnersDescriptionZh: string
  partnersDescriptionEn: string
  partners: { nameZh: string; nameEn: string; text: string }[]
  honorsTitleZh: string
  honorsTitleEn: string
  honorsDescriptionZh: string
  honorsDescriptionEn: string
  honorsSourceNoteZh: string
  honorsSourceNoteEn: string
  honors: { title: string; image: string }[]
  qualificationPartnersTitleZh: string
  qualificationPartnersTitleEn: string
  qualificationPartnersDescriptionZh: string
  qualificationPartnersDescriptionEn: string
  locationTitleZh: string
  locationTitleEn: string
  locationNoteZh: string
  locationNoteEn: string
  serviceNetworkZh: string
  serviceNetworkEn: string
  serviceNetworkNoteZh: string
  serviceNetworkNoteEn: string
}

export type ResearchDirection = {
  icon: 'flask' | 'workflow' | 'map-pin'
  badge: string
  title: string
  text: string
  href: string
}

export type ResearchPageContent = {
  directionsTitleZh: string
  directionsTitleEn: string
  directionsDescriptionZh: string
  directionsDescriptionEn: string
  directions: ResearchDirection[]
  focusTitleZh: string
  focusTitleEn: string
  focusTextZh: string
  focusTextEn: string
  focusImage: string
  focusImageAltZh: string
  focusImageAltEn: string
  focusLinkZh: string
  focusLinkEn: string
  processTitleZh: string
  processTitleEn: string
  processDescriptionZh: string
  processDescriptionEn: string
  process: { title: string; text: string }[]
  contactTitleZh: string
  contactTitleEn: string
  contactDescriptionZh: string
  contactDescriptionEn: string
}

export type SupportCard = {
  title: string
  text: string
  href: string
  link: string
}

export type SupportPageContent = {
  networkTitleZh: string
  networkTitleEn: string
  networkDescriptionZh: string
  networkDescriptionEn: string
  cards: SupportCard[]
  flowImage: string
  flowImageAltZh: string
  flowImageAltEn: string
  documentsTitleZh: string
  documentsTitleEn: string
  documentsDescriptionZh: string
  documentsDescriptionEn: string
}

export type LegalSection = { heading: string; paragraphs: string[] }
export type LegalText = { title: string; intro: string; effective: string; sections: LegalSection[] }

export type LegalPageContent = {
  terms: { zh: LegalText; en: LegalText }
  privacy: { zh: LegalSection[]; en: LegalSection[] }
}

const capabilityDefaults: AboutCapability[] = [
  {
    titleZh: '海洋生态监测与观测',
    titleEn: 'Marine ecological monitoring and observation',
    text: '以原位监测传感器、营养盐自动分析仪、走航式分析仪器、生态监测浮标和自动监测系统，服务海洋防灾减灾、生态预警与海洋观测。',
    href: '/solutions#ocean',
    linkZh: '查看海洋监测方案',
    linkEn: 'View marine monitoring solutions',
  },
  {
    titleZh: '入海口在线监测',
    titleEn: 'Estuary and nearshore monitoring',
    text: '面向入海口、近岸海域与河海联动，提供在线传感器、原位监测设备与监测方案。',
    href: '/solutions#ocean',
    linkZh: '查看入海口监测方案',
    linkEn: 'View estuary monitoring solutions',
  },
  {
    titleZh: '食品安全快速检测',
    titleEn: 'Rapid food-safety testing',
    text: '覆盖食品安全快速检测、农贸市场快检、粮食监管、劣质油检测与应急检测等场景，为食品安全提供现场解决方案。',
    href: '/solutions#food-safety',
    linkZh: '查看食品安全方案',
    linkEn: 'View food-safety solutions',
  },
]

export const homePageDefaults: HomePageContent = {
  seoTitle: '斯坦道科学仪器|原位营养盐分析仪|原位多参数分析仪|海洋生态监测浮标|海洋监测|防灾减灾|赤潮预警|海洋观测',
  seoDescription: '厦门斯坦道成立于2002年，专注海洋生态监测传感器、入海口在线监测仪器和食品安全检测仪器，提供原位监测、生态预警、防灾减灾、入海口监测与食品快检解决方案。',
  heroImage: '/spaq/brand/hero-buoy.webp',
  heroImageAltZh: '近岸海域中的海洋生态监测浮标',
  heroImageAltEn: 'An environmental monitoring buoy in coastal waters',
  heroTrustZh: '创立于 2002 · 国家级专精特新“小巨人”企业',
  heroTrustEn: 'FOUNDED IN 2002 · NATIONAL "LITTLE GIANT" ENTERPRISE',
  heroTitleZh: '让中国的水更清\n海更蓝、食品更安全',
  heroTitleEn: 'Clearer waters.\nBluer seas. Safer food.',
  heroDescriptionZh: '海洋生态监测、入海口在线监测与食品安全检测仪器及整体解决方案。',
  heroDescriptionEn: 'In-situ and underway ocean-monitoring instruments, estuary monitoring and food-safety testing solutions.',
  heroPrimaryLabelZh: '浏览全部产品',
  heroPrimaryLabelEn: 'Browse products',
  heroPrimaryHref: '/products',
  heroSecondaryLabelZh: '查看解决方案',
  heroSecondaryLabelEn: 'Explore solutions',
  heroSecondaryHref: '/solutions',
  heroSpotlightLabelZh: '重点专题',
  heroSpotlightLabelEn: 'FEATURED',
  heroSpotlightTextZh: '海洋生态预警监测浮标',
  heroSpotlightTextEn: 'Marine ecological early-warning monitoring buoy',
  heroSpotlightHref: '/solutions/338',
  applicationsTitleZh: '从海洋到餐桌的监测与检测',
  applicationsTitleEn: 'Monitoring and testing in practice',
  applicationsBrowseHeadingZh: '按应用浏览方案',
  applicationsBrowseHeadingEn: 'Explore by application',
  applicationsEmptyZh: '首页推荐内容正在更新，请稍后查看。',
  applicationsEmptyEn: 'The homepage carousel is being updated. Please check back soon.',
  capabilitiesTitleZh: '从食品安全快检，到海洋立体监测',
  capabilitiesTitleEn: 'From food-safety testing to marine monitoring',
  capabilitiesIntroZh: '斯坦道成立于2002年，围绕原位传感器、分析仪器、生态监测浮标与食品快速检测持续投入，深耕海洋生态与食品安全监测检测能力。',
  capabilitiesIntroEn: 'Founded in 2002, Standards builds in-situ sensors, analysers, monitoring buoys and rapid-testing instruments for ocean monitoring and food safety.',
  milestones: [
    { year: '2002', titleZh: '食品安全快检', titleEn: 'Food-safety rapid testing', detailZh: '自主研发食品安全快速检测仪', detailEn: 'In-house rapid-testing instruments' },
    { year: '2012', titleZh: '海洋原位监测', titleEn: 'In-situ marine monitoring', detailZh: '海洋原位监测浮标与仪器国产化', detailEn: 'Domestic in-situ buoys and analysers' },
    { year: '2018', titleZh: '海洋立体监测', titleEn: 'Integrated ocean monitoring', detailZh: '海洋立体监测系统与大数据平台', detailEn: 'Ocean monitoring networks and data platforms' },
    { year: '2022', titleZh: '走航营养盐与生态预警', titleEn: 'Underway nutrients & ecological warning', detailZh: '走航营养盐与入海口生态监测', detailEn: 'Underway nutrient analysis and estuary monitoring' },
  ],
  strengths: [
    { valueZh: '2002', valueEn: '2002', titleZh: '年创立', titleEn: 'Founded', detailZh: '深耕科学仪器自主研发与产业化', detailEn: 'Founded in 2002 · In-house R&D and commercialisation' },
    { valueZh: '国家级', valueEn: 'National', titleZh: '“小巨人”', titleEn: '"Little Giant"', detailZh: '国家重点支持的专精特新“小巨人”及高新技术企业', detailEn: 'National Specialized "Little Giant" & High-Tech Enterprise' },
    { valueZh: '20+', valueEn: '20+', titleZh: '服务网点', titleEn: 'Service Centers', detailZh: '覆盖全国沿海与内陆的服务网络及备品备件库，400 热线响应', detailEn: '20+ Service Centers · Nationwide delivery, spare parts & support' },
    { valueZh: '权威检定', valueEn: 'Certified', titleZh: '与产学研', titleEn: 'Quality & R&D', detailZh: '携手厦大、浙大、七二五所等，通过生态环境部与国家海洋技术中心检定认证', detailEn: 'Certified Quality · Joint R&D with top universities & institutes' },
  ],
  productsTitleZh: '产品中心',
  productsTitleEn: 'Products',
  productsLinkZh: '全部产品',
  productsLinkEn: 'All products',
  casesTitleZh: '典型案例',
  casesTitleEn: 'Case Studies',
  casesLinkZh: '全部案例',
  casesLinkEn: 'All cases',
  featuredCaseSlugs: ['200', '395'],
  aboutTitleZh: '关于斯坦道',
  aboutTitleEn: 'About Standards',
  aboutImage: '/spaq/brand/about-lab.webp',
  aboutImageAltZh: '斯坦道工程师在实验室调试分析仪器',
  aboutImageAltEn: 'Standards engineer calibrating an analyser in the laboratory',
  aboutCopyZh: '厦门斯坦道科学仪器股份有限公司成立于2002年，专注海洋生态监测、入海口在线监测与食品安全检测。',
  aboutCopyEn: 'Xiamen Standards Scientific Instruments Co., Ltd. was founded in 2002. We develop in-situ ocean-monitoring sensors, nutrient analysers, ecological monitoring buoys, underway nutrient analysers and food-safety testing instruments.',
  credentials: [
    { textZh: '国家重点支持的专精特新“小巨人”企业', textEn: 'National "Little Giant" Specialised Enterprise' },
    { textZh: '国家高新技术企业', textEn: 'National High-Tech Enterprise' },
    { textZh: '国家知识产权优势企业', textEn: 'National IP Advantage Enterprise' },
  ],
  credentialsLinkZh: '查看荣誉资质',
  credentialsLinkEn: 'Honours and qualifications',
  companyLinkZh: '了解公司',
  companyLinkEn: 'Company and capabilities',
  qrImage: '/spaq/brand/wechat-qr.webp',
  qrTitleZh: '微信公众号',
  qrTitleEn: 'WeChat official account',
  qrNoteZh: '扫码关注，获取产品资料',
  qrNoteEn: 'Scan to follow and receive product information',
  contactTitleZh: '让中国的水更清、海更蓝、食品更安全',
  contactTitleEn: 'Clearer waters. Bluer seas. Safer food.',
  contactDescriptionZh: '告诉我们您的监测场景、检测指标与项目需求，一起找到合适的仪器与解决方案。',
  contactDescriptionEn: 'Tell us about your monitoring or testing requirements, and we will work out a suitable instrument and delivery path with you.',
  contactButtonZh: '与我们交流',
  contactButtonEn: 'Get in Touch',
  contactHref: '/contact?mode=general',
  internationalTitle: 'International Inquiries',
  internationalText: 'We welcome technical collaboration, OEM inquiries, and procurement discussions.',
}

export const aboutPageDefaults: AboutPageContent = {
  profileImage: '/spaq/brand/about-lab.webp',
  profileImageAltZh: '斯坦道仪器实验室',
  profileImageAltEn: 'Standards instrument laboratory',
  profileHeadingZh: '自主创新，勤勉服务',
  profileHeadingEn: 'Independent innovation, diligent service',
  profileZh: [...sitandaoProfile],
  profileEn: [
    'Founded in 2002, Xiamen Standards Scientific Instruments Co., Ltd. is a high-tech enterprise that has commercialised in-situ marine monitoring sensors, instruments and ecological monitoring buoys. The company has complete R&D, manufacturing, delivery and service teams. For more than a decade it has supplied self-developed ocean observation buoys, in-situ multiparameter water-quality analysers, in-situ nutrient analysers and underway (laboratory) nutrient analysers to natural-resource, ecological-environment and marine-fishery departments across coastal provinces.',
    'Standards believes in independent innovation and diligent service. It maintains long-term industry-academia-research cooperation with Xiamen University, Zhejiang University, City University of Hong Kong, the State Key Laboratory of Marine Environmental Science and CSSC 725 Research Institute. Its in-situ monitoring sensors, underway analysers and ecological monitoring buoys have been commercialised, and its instruments hold applicable-test reports and environmental-protection certification from the Ministry of Ecology and Environment, together with verification by the National Ocean Technology Center, environmental-service certification, CMMI software maturity certification and information-security service certification.',
    'Our mission: clearer water, bluer oceans and safer food in China.',
  ],
  coreTitleZh: '从海洋监测到食品安全',
  coreTitleEn: 'From marine monitoring to food safety',
  coreDescriptionZh: '聚焦海洋生态监测、入海口在线监测与食品安全快速检测，以自主仪器和解决方案守护海洋生态与食品安全。',
  coreDescriptionEn: 'Three connected fields, one goal: reliable monitoring and testing for ocean ecosystems and food safety.',
  capabilities: capabilityDefaults,
  cultureTitleZh: '企业文化与价值宗旨',
  cultureTitleEn: 'Values and mission',
  cultureDescriptionZh: '以自主创新为动力，以勤勉服务为准则，与科研机构和行业客户长期协同。',
  cultureDescriptionEn: 'Innovation, service and long-term cooperation guide our work.',
  culture: [
    { title: '自主创新', text: '坚持自主创新，形成具有完全自主知识产权的原位监测传感器、走航自动分析仪和原位生态监测浮标等技术成果。' },
    { title: '勤勉服务', text: '以完善的研发、生产、交付和运维团队，为客户提供持续、及时的技术支持和服务。' },
    { title: '产学研协同', text: '与厦门大学、浙江大学、香港城市大学、国家海洋重点实验室及中船重工七二五所等机构长期保持良好的产学研合作。' },
    { title: '企业使命', text: '让中国的水更清、海更蓝、食品更安全。' },
  ],
  historyTitleZh: '发展历程',
  historyTitleEn: 'Our journey',
  historyDescriptionZh: '从食品安全快速检测起步，逐步形成海洋生态监测、入海口在线监测与食品安全检测的技术与产品体系。',
  historyDescriptionEn: 'From food-safety rapid testing in 2002 to ocean monitoring, estuary monitoring and intelligent sensing.',
  history: sitandaoHistory.map(item => ({ ...item })),
  partnersTitleZh: '产学研合作科研院校与机构',
  partnersTitleEn: 'Industry–academia cooperation',
  partnersDescriptionZh: '与国内高校、科研机构保持长期产学研合作，推动海洋监测与分析仪器技术成果转化。',
  partnersDescriptionEn: 'Long-term cooperation in marine monitoring, analytical instruments and engineering applications.',
  partners: [
    { nameZh: '厦门大学', nameEn: 'Xiamen University', text: '在原位监测传感器、走航自动分析仪和生态监测浮标等技术方向开展长期产学研合作。' },
    { nameZh: '浙江大学', nameEn: 'Zhejiang University', text: '围绕海洋监测与环境监测技术开展产学研合作。' },
    { nameZh: '香港城市大学', nameEn: 'City University of Hong Kong', text: '围绕海洋生态监测相关技术开展产学研合作。' },
    { nameZh: '国家海洋重点实验室、中船重工七二五所', nameEn: 'State Key Laboratory of Marine Environmental Science; CSSC 725 Research Institute', text: '在海洋监测技术研发与工程应用方向保持长期合作。' },
  ],
  honorsTitleZh: '荣誉资质',
  honorsTitleEn: 'Honours and qualifications',
  honorsDescriptionZh: '公司公开资料中列示的荣誉资质。',
  honorsDescriptionEn: 'Public honours and qualifications from the company portfolio.',
  honorsSourceNoteZh: '以上荣誉依据公司官网公开资料列示。如需资质证书扫描件、专利清单或合作证明，请联系商务支持人员。',
  honorsSourceNoteEn: 'Honours are listed as published in the company portfolio; certificate copies and patent lists can be requested through our contact channels.',
  honors: sitandaoHonors.map(item => ({ ...item })),
  qualificationPartnersTitleZh: '长期科研合作机构',
  qualificationPartnersTitleEn: 'Long-term research partners',
  qualificationPartnersDescriptionZh: '公司与以下高校及科研机构长期保持产学研合作。',
  qualificationPartnersDescriptionEn: 'The company maintains industry-academia-research cooperation with the following institutions.',
  locationTitleZh: '公司地址与服务网络',
  locationTitleEn: 'Headquarters and service network',
  locationNoteZh: '负责研发、生产、交付及全国服务网络调度。',
  locationNoteEn: 'R&D, manufacturing, delivery and national service coordination.',
  serviceNetworkZh: '全国 20 余个服务网点',
  serviceNetworkEn: '20+ service locations nationwide',
  serviceNetworkNoteZh: sitandaoService.note,
  serviceNetworkNoteEn: sitandaoService.noteEn,
}

export const researchPageDefaults: ResearchPageContent = {
  directionsTitleZh: '四个核心研发方向',
  directionsTitleEn: 'Core research directions',
  directionsDescriptionZh: '从原位传感器、营养盐自动分析到生态监测浮标与食品安全快速检测，持续推动仪器国产化与产业化。',
  directionsDescriptionEn: 'From in-situ sensors and nutrient analysis to ecological buoys and rapid food-safety testing.',
  directions: [
    { icon: 'flask', badge: '原位监测传感器', title: '原位水质与营养盐监测', text: '研发原位水质多参数分析仪、原位营养盐分析仪以及 pH、溶解氧、电导率、浊度等在线传感器，服务近海、入海口与近岸海域的长期连续监测。', href: '/products/category/in-situ' },
    { icon: 'workflow', badge: '走航与实验室分析', title: '海水营养盐自动分析', text: 'iSEA 走航式（实验室）海水营养盐自动分析仪基于分光光度法和自动取样技术，面向科考船、近海调查和实验室分析场景。', href: '/products/category/walk' },
    { icon: 'map-pin', badge: '生态监测浮标', title: '海洋生态监测浮标系统', text: '将原位传感器、数据采集与通信系统集成于浮标、水上平台和渔排基，面向海洋生态预警、防灾减灾与入海口在线监测。', href: '/products/category/in-situ' },
    { icon: 'workflow', badge: '食品安全快检', title: '食品安全快速检测技术', text: '围绕农残、重金属、劣质油、兽残等食品安全风险点，提供便携式、实验室型与车载移动式快速检测装备。', href: '/products/category/food-safety' },
  ],
  focusTitleZh: '把科研成果转化为可靠的监测仪器',
  focusTitleEn: 'Turning research into reliable monitoring instruments',
  focusTextZh: '公司与厦门大学、浙江大学、香港城市大学、国家海洋重点实验室及中船重工七二五所等机构长期合作，相关仪器产品取得生态环境部适用性检测报告、环保认证，通过国家海洋技术中心的检定、环境服务认证、软件成熟度 CMMI 认证和信息安全服务认证等多项能力和资质认证。',
  focusTextEn: 'The company cooperates with Xiamen University, Zhejiang University, City University of Hong Kong, the State Key Laboratory of Marine Environmental Science and CSSC 725 Research Institute. Its instruments hold applicable-test reports, environmental-protection, verification, environmental-service, CMMI and information-security certifications.',
  focusImage: '/spaq/media/859ab7684cc205.webp',
  focusImageAltZh: 'iSEA 走航式海水营养盐自动分析仪',
  focusImageAltEn: 'iSEA underway nutrient analyser',
  focusLinkZh: '查看全部监测仪器',
  focusLinkEn: 'Explore instruments',
  processTitleZh: '从技术研发到工程应用',
  processTitleEn: 'From technology to application',
  processDescriptionZh: '自主研发、开放合作与规范验证共同支撑仪器的工程化应用。',
  processDescriptionEn: 'Independent research, open cooperation and verifiable quality support every instrument we deliver.',
  process: [
    { title: '自主研发', text: '形成具有完全自主知识产权的原位监测传感器、走航自动分析仪和原位生态监测浮标等技术成果。' },
    { title: '产学研协同', text: '与厦门大学、浙江大学、香港城市大学、国家海洋重点实验室及中船重工七二五所等机构保持长期合作。' },
    { title: '检测与认证', text: '相关仪器产品取得生态环境部适用性检测报告、环保认证，通过国家海洋技术中心的检定、环境服务认证、软件成熟度 CMMI 认证和信息安全服务认证等。' },
    { title: '应用与服务', text: '为沿海省份自然资源、生态环境及海洋渔业部门提供监测装备与解决方案，并通过 20 余个服务网点提供交付和运维支持。' },
  ],
  contactTitleZh: '有海洋监测或食品安全检测需求？',
  contactTitleEn: 'Looking for a monitoring or testing partnership?',
  contactDescriptionZh: '请告诉我们应用场景、样品基质和监测参数，我们的技术团队将协助您完成仪器选型与系统方案设计。',
  contactDescriptionEn: 'Tell us your application, matrix and monitoring parameters; our engineers will help with instrument selection and system design.',
}

export const supportPageDefaults: SupportPageContent = {
  networkTitleZh: '全国服务网络与技术支持',
  networkTitleEn: 'Nationwide service and support',
  networkDescriptionZh: sitandaoService.paragraphs[0],
  networkDescriptionEn: sitandaoService.paragraphs[0],
  cards: [
    { title: '全国服务网络', text: '斯坦道设有 20 余个服务网点并设置备品备件库，保证产品供应和服务响应的快速高效。', href: '/contact', link: '联系我们' },
    { title: '24 小时服务热线', text: '全国统一服务热线 400-855-8955：按 2 号键进入售后专线，按 4 号键进入投诉建议专线。', href: 'tel:4008558955', link: '拨打服务热线' },
    { title: '安装调试与现场维修', text: '提供专业的现场安装调试、高效的现场故障维修，以及贴心的电话远程指导跟进。', href: '/contact', link: '咨询服务' },
    { title: '培训与持续支持', text: '提供系统、全面、持续的产品培训和严格、规范的岗前培训，帮助用户稳定使用仪器与系统。', href: '/contact', link: '咨询培训' },
  ],
  flowImage: sitandaoService.flowImage,
  flowImageAltZh: '斯坦道服务流程',
  flowImageAltEn: 'Standards service flow',
  documentsTitleZh: '资料下载与产品技术规格',
  documentsTitleEn: 'Downloads and specification requests',
  documentsDescriptionZh: '下载产品介绍资料，或按具体产品向技术团队索取规格书与配置说明。',
  documentsDescriptionEn: 'Download product introductions or request product specification sheets from our team.',
}

function sectionsFromTerms(sections: { title: string; paragraphs: string[] }[]): LegalSection[] {
  return sections.map(section => ({ heading: section.title, paragraphs: [...section.paragraphs] }))
}

const privacyZh: LegalSection[] = [
  { heading: '信息收集与使用', paragraphs: ['本页面说明您通过本站咨询表单提交个人信息时的处理规则。我们仅在响应您的咨询、产品选型和技术服务需求所必需的范围内收集和使用相关信息。', '咨询表单会收集您主动填写的姓名、联系方式、单位名称及需求说明。上述信息仅用于与您取得联系、回复咨询或安排后续技术服务，不会用于与本次咨询无关的用途。'] },
  { heading: '信息安全', paragraphs: ['我们采取合理的安全措施保护您提交的信息。除法律法规要求或经您授权外，我们不会向无关第三方提供您的个人信息。'] },
  { heading: '查询、更正与删除', paragraphs: ['您可以拨打全国热线 400-855-8955，要求查询、更正或删除您通过本站提交的咨询信息。'] },
  { heading: '访问统计', paragraphs: ['本站可能使用不依赖 Cookie 的基础访问统计了解页面访问情况，统计信息不包含姓名、电话或咨询内容。'] },
]

const privacyEn: LegalSection[] = [
  { heading: 'Information we collect and how we use it', paragraphs: ['We only collect and use the information you voluntarily submit through the enquiry form — such as your name, contact details, organisation and requirement description — to respond to your enquiry, advise on products and arrange technical service. We do not use it for unrelated purposes.'] },
  { heading: 'Information security', paragraphs: ['We take reasonable security measures to protect the information you submit. Except as required by law or authorised by you, we do not provide your personal information to unrelated third parties.'] },
  { heading: 'Access, correction and deletion', paragraphs: ['You may call our national hotline 400-855-8955 to request access to, correction of or deletion of the enquiry information you submitted through this website.'] },
  { heading: 'Analytics', paragraphs: ['This website may use cookie-free basic analytics to understand page visits. Such statistics do not include names, telephone numbers or enquiry content.'] },
]

export const legalPageDefaults: LegalPageContent = {
  terms: {
    zh: {
      title: termsContent.zh.title,
      intro: termsContent.zh.intro,
      effective: termsContent.zh.effective,
      sections: sectionsFromTerms(termsContent.zh.sections),
    },
    en: {
      title: termsContent.en.title,
      intro: termsContent.en.intro,
      effective: termsContent.en.effective,
      sections: sectionsFromTerms(termsContent.en.sections),
    },
  },
  privacy: { zh: privacyZh, en: privacyEn },
}
