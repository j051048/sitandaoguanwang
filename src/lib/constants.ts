export const company = {
  name: '厦门斯坦道科学仪器股份有限公司', short: '斯坦道', phone: '400-855-8955', email: 'info@spaq.com.cn',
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
  'public-security',
  'food-safety',
  'agricultural-enforcement',
  'industrial-monitoring',
  'testing-equipment',
  'custom-development',
]
export const industryMeta: Record<string, { title: string; tag: string; description: string; icon: string }> = {
  'public-security': {
    title: '公检行业解决方案',
    tag: '公检执法',
    description: '环食药侦、公益诉讼等数字监管，助力公检机关高效执法',
    icon: 'Shield',
  },
  'food-safety': {
    title: '食安监管解决方案',
    tag: '食品安全',
    description: '食品安全监管检测全流程方案，保障食品安全可追溯',
    icon: 'Apple',
  },
  'agricultural-enforcement': {
    title: '农业监管解决方案',
    tag: '农业监管',
    description: '农业执法检测与取证方案，提升农业监管数字化水平',
    icon: 'Sprout',
  },
  'industrial-monitoring': {
    title: '工业在线解决方案',
    tag: '工业制造',
    description: '在线近红外、锂电、发酵等工业场景实时检测与分析',
    icon: 'Factory',
  },
  'testing-equipment': {
    title: '智能检测装备',
    tag: '检测装备',
    description: '现场快速检测仪器与装备，满足多场景即时检测需求',
    icon: 'Microscope',
  },
  'custom-development': {
    title: '定制开发服务',
    tag: '定制服务',
    description: '根据行业需求提供定制化数字监管与检测解决方案',
    icon: 'Code',
  },
}
/** 六大行业方案与分类的英文名称，供 /en 站点使用。 */
export const industryMetaEn: Record<string, { title: string; tag: string; description: string }> = {
  'public-security': { title: 'Public security & procuratorial solutions', tag: 'Public security', description: 'Digital supervision for food-drug-environment investigation and public-interest litigation.' },
  'food-safety': { title: 'Food safety supervision solutions', tag: 'Food safety', description: 'End-to-end testing and traceable supervision for food safety.' },
  'agricultural-enforcement': { title: 'Agricultural enforcement solutions', tag: 'Agriculture', description: 'Testing and evidence collection for agricultural enforcement in the field.' },
  'industrial-monitoring': { title: 'Industrial online monitoring solutions', tag: 'Industry', description: 'Online NIR, lithium battery and fermentation scenarios with real-time analysis.' },
  'testing-equipment': { title: 'Intelligent testing equipment', tag: 'Testing equipment', description: 'Portable, multi-parameter instruments for immediate on-site testing.' },
  'custom-development': { title: 'Custom development services', tag: 'Custom service', description: 'Tailored digital supervision and testing solutions for specific industry needs.' },
}

export const industryDescriptions: Record<string, string> = Object.fromEntries(
  Object.entries(industryMeta).map(([k, v]) => [k, v.description])
)
export const categories = [
  { slug: 'digital-platforms', name: '数字监管平台', nameEn: 'Digital supervision platforms', description: '让业务、设备与数据协同运转。', descriptionEn: 'Keep business, devices and data working together.' },
  { slug: 'rapid-testing', name: '快速检测设备', nameEn: 'Rapid testing instruments', description: '面向现场筛查的便携与多参数检测。', descriptionEn: 'Portable and multi-parameter testing for field screening.' },
  { slug: 'smart-terminals', name: '校园食安设备', nameEn: 'School food-safety equipment', description: '面向学校与团餐食堂的智能晨检、留样、后厨视觉、食材快检与监管台账配套装备。', descriptionEn: 'Smart morning check-in, sample retention, kitchen vision, rapid testing and shared ledger equipment for school canteens.' },
  { slug: 'online-analysis', name: '在线分析设备', nameEn: 'Online analysis instruments', description: '面向连续监测需求的设备选型与集成。', descriptionEn: 'Instruments and integration for continuous monitoring.' },
  { slug: 'spectroscopy', name: '光谱与质谱设备', nameEn: 'Spectroscopy & mass spectrometry', description: '从物质识别到分析验证的技术工具。', descriptionEn: 'From substance identification to analytical verification.' },
  { slug: 'laboratory', name: '实验室分析仪器', nameEn: 'Laboratory instruments', description: '服务规范化检测流程与实验室应用。', descriptionEn: 'For standardised testing workflows and laboratory applications.' },
  { slug: 'forensics', name: '执法取证装备', nameEn: 'Forensic equipment', description: '支持现场识别、信息记录与取证协同。', descriptionEn: 'On-site identification, records and evidence handling.' },
  { slug: 'consumables', name: '试剂与耗材', nameEn: 'Reagents & consumables', description: '围绕检测方法与设备型号确认适配方案。', descriptionEn: 'Confirm suitable reagents and consumables for your method and model.' },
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
  name: 'Xiamen Standards Scientific Instruments Co., Ltd.', short: 'Standards', phone: '+86-400-855-8955', email: 'info@spaq.com.cn',
  address: 'No. 23 Wanghai Road, Software Park Phase II, Siming District, Xiamen, Fujian, China',
  laboratory: '',
}
export const categoryName = (slug: string) => categories.find(c => c.slug === slug)?.name || slug
export const siteURL = () => {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, '')
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`.replace(/\/$/, '')
  if (process.env.NODE_ENV === 'production') console.warn('[site] 未配置 NEXT_PUBLIC_SITE_URL，canonical、sitemap 与表单来源校验将回退到本地地址，请在部署环境中显式设置。')
  return 'https://www.spaq.com.cn'
}
