export interface SpaqNavItem {
  label: string
  href: string
  menu?: 'products' | 'cases' | 'about'
}

export const spaqBrand = {
  shortName: '斯坦道',
  companyName: '厦门斯坦道科学仪器股份有限公司',
  partnerName: '厦门转识成智海洋科技有限公司',
  englishName: 'Xiamen Standards Scientific Instruments Co., Ltd.',
  logo: '/spaq/brand/header-logo.webp',
  footerLogo: '/spaq/brand/footer-logo.webp',
  wechatQr: '/spaq/brand/wechat-qr.webp',
  address: '厦门市思明区软件园二期望海路23号',
  salesPhone: '18655409318',
  hotline: '400-855-8955',
  hotlineNote: '按 2 号键进入售后专线，按 4 号键进入投诉建议专线',
  fax: '0592-3921198',
  icp: '闽ICP备05026503号-1',
  copyright: '© 2021 厦门斯坦道科学仪器股份有限公司',
} as const

export const spaqMeta = {
  title: '斯坦道科学仪器|原位营养盐分析仪|原位多参数分析仪|海洋生态监测浮标|海洋监测|防灾减灾|赤潮预警|海洋观测',
  description: '厦门斯坦道成立于2002年，是国内领先的海洋生态监测传感器和在线水环境监测仪器的创新企业。10多年来，在原位传感器、近岸海域生态环境浮标、海洋牧场监测、海水养殖尾水监测、湖库生态剖面监测方面进行大量科技创新和产业化，已形成陆海统筹立体监测能力，为生态环境、海洋环境、水利水务及渔业养殖等单位提供专业、严谨、全面的解决方案和数字化服务。',
  keywords: ['斯坦道科学仪器', '原位营养盐分析仪', '原位多参数分析仪', '海洋生态监测浮标', '海洋监测', '防灾减灾', '赤潮预警', '海洋观测'],
  defaultImage: '/spaq/media/209cdda27fa299.webp',
} as const

export const spaqPrimaryNav: SpaqNavItem[] = [
  { label: '首页', href: '/' },
  { label: '产品中心', href: '/products', menu: 'products' },
  { label: '典型案例', href: '/cases', menu: 'cases' },
  { label: '公司新闻', href: '/news' },
  { label: '关于我们', href: '/about', menu: 'about' },
]

export const spaqAboutNav = [
  { label: '公司简介', href: '/about' },
  { label: '发展历程', href: '/about/history' },
  { label: '荣誉资质', href: '/about/honors' },
  { label: '服务与技术', href: '/about/services' },
]

export const spaqProductMenu = [
  { label: '走航海洋生态监测仪', href: '/products/category/walk' },
  { label: '原位海洋监测装备', href: '/products/category/in-situ' },
  { label: '海水养殖监测仪器', href: '/products/category/aquaculture' },
  { label: '入海口在线监测仪', href: '/products/category/estuary' },
  { label: '食品安全检测仪器', href: '/products/category/food-safety' },
]

export const spaqCaseMenu = [
  { label: '海洋生态与防灾减灾', href: '/cases?group=ocean' },
  { label: '海水养殖监测', href: '/cases?group=aquaculture' },
  { label: '水生态环境监测', href: '/cases?group=water' },
  { label: '餐饮智慧管理', href: '/cases?group=catering' },
  { label: '食品安全智能管理', href: '/cases?group=food-safety' },
]

export const spaqFooterNav = [
  { label: '解决方案', href: '/solutions' },
  { label: '产品中心', href: '/products' },
  { label: '典型案例', href: '/cases' },
  { label: '公司新闻', href: '/news' },
  { label: '关于我们', href: '/about' },
]

export const spaqAuxNav = [
  { label: '联系我们', href: '/contact' },
  { label: '网站地图', href: '/sitemap' },
  { label: '法律声明', href: '/legal' },
  { label: '隐私声明', href: '/privacy' },
  { label: '资料下载', href: '/materials' },
  { label: '友情连接', href: '/links' },
]

export const spaqBanner = {
  products: '/spaq/media/a68a0f4b4b780d.webp',
  solutions: '/spaq/media/8ee47d8e7d44b1.webp',
  cases: '/spaq/media/8adecb1cf74db6.webp',
  news: '/spaq/media/5f7f81ed53e0e1.webp',
  about: '/spaq/media/6b3cd84491a627.webp',
  legal: '/spaq/media/a4ddb0ad3b9486.webp',
} as const

export const spaqSearchKeywords = ['营养盐分析仪', '海洋生态监测浮标', '海水养殖监测', '入海口在线监测', '食品安全检测仪']

/** 原站首页“新闻资讯”轮播的固定 14 条顺序（itemid）。 */
export const spaqHomeNewsFeatureIds = [
  '436', '435', '434', '432', '419', '418', '417',
  '416', '396', '413', '397', '387', '263', '234',
]

export const spaqService = {
  hotline: '400-855-8955',
  hotlineNote: '按 2 号键进入售后专线，按 4 号键进入投诉建议专线',
  network: '20',
}
