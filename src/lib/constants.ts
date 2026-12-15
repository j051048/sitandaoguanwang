export const company = {
  name: '厦门斯坦道科学仪器股份有限公司', short: '斯坦道', phone: '400-855-8955', email: '',
  address: '厦门市思明区软件园二期望海路23号',
  laboratory: '',
  icp: '闽ICP备05026503号-1', security: '',
}
export const navigation = [
  { label: '解决方案', href: '/solutions' },
  { label: '产品中心', href: '/products' },
  { label: '技术与研发', href: '/research' },
  { label: '应用案例', href: '/cases' },
  { label: '新闻洞察', href: '/insights' },
  { label: '关于我们', href: '/about' },
]
export const aboutNavigation = [
  { label: '公司介绍', href: '/about' },
  { label: '资质与合作', href: '/about/qualifications' },
  { label: '联系与来访', href: '/contact' },
]
export const industrySlugs = [
  'ocean',
  'aquaculture',
  'surface-water',
  'groundwater',
  'catering',
  'food-safety',
]
export const industryMeta: Record<string, { title: string; tag: string; description: string; icon: string }> = {
  ocean: {
    title: '海洋监测与观测',
    tag: '海洋监测',
    description: '面向海洋生态预警、防灾减灾、赤潮预警与海洋观测的在线监测方案。',
    icon: 'Activity',
  },
  aquaculture: {
    title: '海水养殖监测',
    tag: '养殖尾水',
    description: '养殖尾水、海水养殖在线监测与原位监测方案。',
    icon: 'Sprout',
  },
  'surface-water': {
    title: '地表水监测',
    tag: '水环境',
    description: '饮用水水源、湖库、天然水体及感潮河段在线监测。',
    icon: 'FlaskConical',
  },
  groundwater: {
    title: '地下水水质安全监控',
    tag: '地下水',
    description: '地下水水质安全自动化监测方案。',
    icon: 'ScanLine',
  },
  catering: {
    title: '餐饮智慧管理',
    tag: '餐饮监管',
    description: '餐饮供应链、后厨与校园食堂食品安全管理。',
    icon: 'UtensilsCrossed',
  },
  'food-safety': {
    title: '食品安全智能管理',
    tag: '食品安全',
    description: '食品安全快速检测、应急检测与农贸市场快检解决方案。',
    icon: 'Apple',
  },
}
/** 六大行业方案与分类的英文名称，供 /en 站点使用。 */
export const industryMetaEn: Record<string, { title: string; tag: string; description: string }> = {
  ocean: { title: 'Ocean monitoring & observation', tag: 'Ocean', description: 'Online monitoring for marine early warning, disaster prevention and ocean observation.' },
  aquaculture: { title: 'Aquaculture monitoring', tag: 'Aquaculture', description: 'Online and in-situ monitoring for aquaculture and tail-water treatment.' },
  'surface-water': { title: 'Surface water monitoring', tag: 'Water', description: 'Online monitoring for drinking-water sources, lakes, reservoirs and rivers.' },
  groundwater: { title: 'Groundwater quality monitoring', tag: 'Groundwater', description: 'Automated monitoring for groundwater quality and safety.' },
  catering: { title: 'Catering smart management', tag: 'Catering', description: 'Food-safety management for catering supply chains, kitchens and canteens.' },
  'food-safety': { title: 'Food safety supervision solutions', tag: 'Food safety', description: 'End-to-end testing and traceable supervision for food safety.' },
}

export const industryDescriptions: Record<string, string> = Object.fromEntries(
  Object.entries(industryMeta).map(([k, v]) => [k, v.description])
)
export const categories = [
  { slug: 'walk', name: '走航海洋生态监测仪', nameEn: 'Underway ocean monitoring', description: '面向科考船、近海与河口走航监测的自动分析仪器。', descriptionEn: 'Automated analyzers for research vessels, coastal and estuary surveys.' },
  { slug: 'in-situ', name: '原位海洋监测装备', nameEn: 'In-situ ocean monitoring', description: '原位营养盐、多参数水质分析仪与浮标监测系统。', descriptionEn: 'In-situ nutrient analyzers, multiparameter probes and buoy systems.' },
  { slug: 'aquaculture', name: '海水养殖监测仪器', nameEn: 'Aquaculture monitoring', description: '养殖尾水、海水养殖在线与原位监测设备。', descriptionEn: 'Online and in-situ instruments for aquaculture and tail water.' },
  { slug: 'estuary', name: '入海口在线监测仪', nameEn: 'Estuary & water monitoring', description: '水库、浮船、微型水质监测站与在线传感器。', descriptionEn: 'Reservoir, floating-station, mini-station and online sensors.' },
  { slug: 'food-safety', name: '食品安全检测仪器', nameEn: 'Food-safety testing', description: '食品安全快速检测、执法、农残、重金属与真菌毒素检测仪器。', descriptionEn: 'Rapid food-safety testing, enforcement and laboratory instruments.' },
] as const
export const navigationEn = [
  { label: 'Solutions', href: '/solutions' },
  { label: 'Products', href: '/products' },
  { label: 'R&D', href: '/research' },
  { label: 'Cases', href: '/cases' },
  { label: 'Insights', href: '/insights' },
  { label: 'About Us', href: '/about' },
]
export const companyEn = {
  name: 'Xiamen Standards Scientific Instruments Co., Ltd.', short: 'Standards', phone: '+86-400-855-8955', email: '',
  address: 'No. 23 Wanghai Road, Software Park II, Siming District, Xiamen, China',
  laboratory: '',
}
export const categoryName = (slug: string) => categories.find(c => c.slug === slug)?.name || slug
export const siteURL = () => {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, '')
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`.replace(/\/$/, '')
  if (process.env.NODE_ENV === 'production') console.warn('[site] 未配置 NEXT_PUBLIC_SITE_URL，canonical、sitemap 与表单来源校验将回退到本地地址，请在部署环境中显式设置。')
  return 'http://localhost:3399'
}
