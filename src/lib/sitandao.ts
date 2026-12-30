import productsJson from '@/data/spaq/products.json'
import solutionsJson from '@/data/spaq/solutions.json'
import casesJson from '@/data/spaq/cases.json'
import newsJson from '@/data/spaq/news.json'
import homeJson from '@/data/spaq/home.json'
import materialsJson from '@/data/spaq/materials.json'
import categoriesJson from '@/data/spaq/categories.json'
import { categories as localizedCategories } from './constants'
import type { Article, Case, HomeHighlight, Product, Resource, Solution } from '@/payload-types'

export type SitandaoImage = { src: string; thumb?: string; label?: string }

export type SitandaoProductCategory = {
  slug: string
  label: string
  ids: string[]
  subcategories: { lcid: number; label: string; ids: string[] }[]
}

type ProductBase = Omit<Product, 'category' | 'subcategory' | 'introHtml' | 'contentHtml' | 'gallery' | 'price' | 'sourceUrl'>
type SolutionBase = Omit<Solution, 'groupSlug' | 'contentHtml' | 'gallery' | 'sourceUrl'>
type CaseBase = Omit<Case, 'groupSlug' | 'date' | 'contentHtml' | 'gallery' | 'sourceUrl'>
type ArticleBase = Omit<Article, 'contentHtml' | 'sourceUrl'>

export type SitandaoProduct = ProductBase & {
  category: string
  categoryLabel: string
  categoryName: string
  productId: string
  subcategory: { lcid: number; label: string } | null
  summary: string
  cover: string
  coverThumb: string
  introHtml: string
  contentHtml: string
  gallery: SitandaoImage[]
  sourceUrl: string
  price?: string
}

export type SitandaoSolution = SolutionBase & {
  group: string
  groupSlug: string
  cover: string
  coverThumb: string
  contentHtml: string
  gallery: SitandaoImage[]
  sourceUrl: string
  itemId: string
}

export type SitandaoCase = CaseBase & {
  group: string
  groupSlug: string
  date: string
  cover: string
  coverThumb: string
  contentHtml: string
  contentGallery: SitandaoImage[]
  sourceUrl: string
  itemId: string
}

export type SitandaoArticle = ArticleBase & {
  date: string
  cover: string
  coverThumb: string
  contentHtml: string
  sourceUrl: string
  itemId: string
}

export type SitandaoDocument = {
  slug: string
  title: string
  description: string
  file: string
  fileLabel: string
  size: string
  images: SitandaoImage[]
}

export type SitandaoCatalog = {
  products: SitandaoProduct[]
  solutions: SitandaoSolution[]
  cases: SitandaoCase[]
  articles: SitandaoArticle[]
  resources: Resource[]
}

type RawProduct = {
  id: string
  title: string
  category: string
  categoryLabel: string
  subcategory: { lcid: number; label: string } | null
  summary: string
  cover: string
  coverThumb: string
  introHtml: string
  contentHtml: string
  gallery: SitandaoImage[]
  sourceUrl: string
}

type RawSolution = {
  id: string
  title: string
  group: string
  groupSlug: string
  summary: string
  cover: string
  coverThumb: string
  contentHtml: string
  gallery: SitandaoImage[]
  sourceUrl: string
}

type RawCase = {
  id: string
  title: string
  group: string
  groupSlug: string
  date: string
  summary: string
  cover: string
  coverThumb: string
  contentHtml: string
  gallery: SitandaoImage[]
  sourceUrl: string
}

type RawArticle = {
  id: string
  title: string
  date: string
  summary: string
  cover: string
  coverThumb: string
  contentHtml: string
  sourceUrl: string
}

const targetCategories = categoriesJson as SitandaoProductCategory[]
const targetProducts = productsJson as RawProduct[]
const targetSolutions = solutionsJson as RawSolution[]
const targetCases = casesJson as RawCase[]
const targetNews = newsJson as RawArticle[]
const targetHome = homeJson as { banners: { desktop: string; mobile: string; href: string; alt: string }[] }
export const targetDocuments = (materialsJson as { documents: SitandaoDocument[] }).documents

const STAMP = '2026-09-16T00:00:00.000Z'

export const sitandaoCategories = targetCategories.map((category, index) => {
  const en = localizedCategories.find(item => item.slug === category.slug)
  return {
    slug: category.slug,
    name: category.label,
    nameEn: en?.nameEn || category.label,
    description: category.subcategories.length > 0 ? `${category.label}（含 ${category.subcategories.length} 个系列）` : category.label,
    descriptionEn: en?.descriptionEn || category.label,
    order: index,
  }
})

export const sitandaoSolutionGroups = Array.from(
  new Map(targetSolutions.map(item => [item.groupSlug, { slug: item.groupSlug, title: item.group }])).values(),
)

export const sitandaoCaseGroups = Array.from(
  new Map(targetCases.map(item => [item.groupSlug, { slug: item.groupSlug, title: item.group }])).values(),
)

function targetId(id: string) {
  const value = Number(id)
  return Number.isFinite(value) ? value : Math.abs(Array.from(id).reduce((hash, char) => hash * 31 + char.charCodeAt(0), 7))
}

function splitPrice(title: string) {
  const matched = title.match(/^(.*?)\s*(￥[\d,.]+元\/[^\s]+)$/)
  if (!matched) return { title, price: undefined }
  return { title: matched[1], price: matched[2] }
}

const solutions: SitandaoSolution[] = targetSolutions.map((item, index) => ({
  id: targetId(item.id),
  itemId: item.id,
  slug: item.id,
  title: item.title,
  description: item.summary,
  subtitle: item.group,
  group: item.group,
  groupSlug: item.groupSlug,
  imagePath: item.cover,
  cover: item.cover,
  coverThumb: item.coverThumb,
  contentHtml: item.contentHtml,
  gallery: item.gallery || [],
  sourceUrl: item.sourceUrl,
  sortOrder: index,
  _status: 'published',
  reviewStatus: 'approved',
  createdAt: STAMP,
  updatedAt: STAMP,
}))

const solutionIdsByGroup = new Map<string, number[]>()
for (const solution of solutions) {
  solutionIdsByGroup.set(solution.groupSlug, [...(solutionIdsByGroup.get(solution.groupSlug) || []), solution.id])
}

const categoryGroup: Record<string, string> = {
  walk: 'ocean',
  'in-situ': 'ocean',
  estuary: 'ocean',
  'food-safety': 'food-safety',
}

const categoryLabel = new Map(targetCategories.map(category => [category.slug, category.label]))

const products: SitandaoProduct[] = targetProducts.map((item, index) => {
  const named = splitPrice(item.title)
  return {
    id: targetId(item.id),
    productId: item.id,
    slug: item.id,
    title: named.title,
    price: named.price,
    description: item.summary,
    category: item.category,
    categoryLabel: item.categoryLabel || categoryLabel.get(item.category) || item.category,
    categoryName: item.categoryLabel || categoryLabel.get(item.category) || item.category,
    subcategory: item.subcategory,
    productKind: 'hardware',
    model: null,
    imagePath: item.cover,
    cover: item.cover,
    coverThumb: item.coverThumb,
    coverAlt: item.title,
    summary: item.summary,
    introHtml: item.introHtml,
    contentHtml: item.contentHtml,
    gallery: item.gallery || [],
    sourceUrl: item.sourceUrl,
    availability: 'consult',
    featured: index === 0 || ['422', '42', '378', '373', '371', '366'].includes(item.id),
    sortOrder: index,
    solutions: solutionIdsByGroup.get(categoryGroup[item.category] || 'ocean') || [],
    applications: [{ text: item.categoryLabel || categoryLabel.get(item.category) || '行业应用' }],
    sections: [],
    _status: 'published',
    reviewStatus: 'approved',
    createdAt: STAMP,
    updatedAt: STAMP,
  }
})

const cases: SitandaoCase[] = targetCases.map((item, index) => ({
  id: targetId(item.id),
  itemId: item.id,
  slug: item.id,
  title: item.title,
  description: item.summary,
  date: item.date,
  group: item.group,
  groupSlug: item.groupSlug,
  kind: 'application',
  location: item.group,
  imagePath: item.cover,
  cover: item.cover,
  coverThumb: item.coverThumb,
  coverAlt: item.title,
  contentHtml: item.contentHtml,
  contentGallery: item.gallery || [],
  gallery: (item.gallery || []).map(image => ({ imagePath: image.src, caption: '' })),
  sourceUrl: item.sourceUrl,
  authorization: '官网公开案例资料',
  solutions: solutionIdsByGroup.get(item.groupSlug) || [],
  products: [],
  sortOrder: index,
  _status: 'published',
  reviewStatus: 'approved',
  createdAt: STAMP,
  updatedAt: STAMP,
}))

const articles: SitandaoArticle[] = targetNews
  .map((item, index): SitandaoArticle => ({
    id: targetId(item.id),
    itemId: item.id,
    slug: item.id,
    title: item.title,
    description: item.summary,
    date: item.date,
    category: 'company' as const,
    publishedDate: new Date(`${item.date}T00:00:00.000Z`).toISOString(),
    imagePath: item.cover,
    cover: item.cover,
    coverThumb: item.coverThumb,
    coverAlt: item.title,
    contentHtml: item.contentHtml,
    sourceUrl: item.sourceUrl,
    sortOrder: index,
    sections: [],
    _status: 'published',
    reviewStatus: 'approved',
    createdAt: STAMP,
    updatedAt: STAMP,
  }))
  .sort((a, b) => b.publishedDate.localeCompare(a.publishedDate))

const resources: Resource[] = targetDocuments.map((doc, index) => ({
  id: index + 1,
  slug: doc.slug,
  title: doc.title,
  description: doc.description,
  fileLabel: doc.fileLabel,
  imagePath: doc.images[0]?.src || null,
  sortOrder: index,
  _status: 'published',
  reviewStatus: 'approved',
  createdAt: STAMP,
  updatedAt: STAMP,
}))

export function sitandaoCatalog(): SitandaoCatalog {
  return { products, solutions, cases, articles, resources }
}

export const sitandaoHomeHighlights: HomeHighlight[] = targetHome.banners.map((banner, index) => {
  const product = products.find(item => banner.href === `/products/${item.slug}`)
  const category = sitandaoCategories.find(item => banner.href === `/products/category/${item.slug}`)
  const description = product?.summary || (category ? `${category.name}：面向海洋生态监测与水质在线监测的系列装备与解决方案。` : '斯坦道科学仪器 · 海洋监测与食品安全检测解决方案。')
  return {
    id: 9000 + index,
    slug: `home-banner-${index + 1}`,
    title: banner.alt,
    description,
    linkType: 'custom',
    customHref: banner.href,
    imagePath: banner.desktop,
    imageAlt: banner.alt,
    sortOrder: index,
    _status: 'published',
    reviewStatus: 'approved',
    createdAt: STAMP,
    updatedAt: STAMP,
    // 目标站为移动端单独出图；保留在图卡扩展字段中，供后续按断点切换。
    ...({ mobileImagePath: banner.mobile } as object),
  } as HomeHighlight
})

export const sitandaoSettings = {
  companyName: '厦门斯坦道科学仪器股份有限公司',
  partnerName: '厦门转识成智海洋科技有限公司',
  phone: '400-855-8955',
  salesPhone: '18655409318',
  hotline: '400-855-8955',
  fax: '0592-3921198',
  email: '',
  address: '厦门市思明区软件园二期望海路23号',
  labAddress: '',
  icp: '闽ICP备05026503号-1',
  securityRegistration: '',
} as const

export const sitandaoProfile = [
  '厦门斯坦道科学仪器股份有限公司成立于2002年，是国内较早实现海洋原位监测传感器、仪器和生态监测浮标商品化的高新技术企业，拥有完善的研发、生产、交付和运维团队。10年来为各沿海省份的自然资源、生态环境及海洋渔业部门提供自主创新的海洋观测浮标、原位水质多参数分析仪、原位营养盐分析仪和走航式（实验室）营养盐自动分析仪。致力于海洋防灾减灾观测与生态预警监测、渔排基日常监测及垂直剖面监测等技术的创新与产业化。',
  '斯坦道坚持以自主创新、勤勉服务的理念，与厦门大学、浙江大学、香港城市大学、国家海洋重点实验室及中船重工七二五所等多所机构长期保持良好的产学研合作，实现具有完全自主知识产权的原位监测传感器、走航自动分析仪和原位生态监测浮标等技术成果，实现系列传感器和仪器商品化和产业化。相关仪器产品取得生态环境部适用性检测报告、环保认证，通过国家海洋技术中心的检定、环境服务认证、软件成熟度CMMI认证和信息安全服务认证等多项能力和资质认证。',
  '斯坦道的使命：“让中国的水更清、海更蓝、食品更安全”。',
]

export const sitandaoHistory = [
  { period: '2002–2010', text: '2002年公司成立，自主研发食品安全快速检测仪，为食品安全提供解决方案；评为高新技术企业，为奥运会及世博会食品安全保驾护航。' },
  { period: '2012–2016', text: '第一次转型，开发海洋原位监测浮标，实现海水原位监测仪器的国产化；研究开发微型水站，推动流域网络化监测。' },
  { period: '2017', text: '荣获国家科技进步二等奖；评为福建省新型研发机构；服务金砖会晤。' },
  { period: '2018', text: '建立江河湖海立体监测系统及大数据平台保护文昌鱼，开发坐底式监测系统。' },
  { period: '2019', text: '在长江流域建设超过100个微型水站；水体富营养化研究，开发剖面监测系统。' },
  { period: '2020', text: '开发黄河高浊度专用水质监测系统；开发入海口高盐度专用水质监测系统。' },
  { period: '2021', text: '第二次转型，开发数字环保；迈向“9+X”、溯源、通量等环境监测大方向。' },
  { period: '2022', text: '开发走航式营养盐自动分析、入海口生态监测等自动监测新技术。' },
]

export const sitandaoHonors = [
  { title: '国家重点支持的专精特新小巨人企业', image: '/spaq/media/6b0c6fd1b03a67.webp' },
  { title: '国家知识产权优势企业', image: '/spaq/media/d2c4a7cfaa5782.webp' },
  { title: '国家科学技术进步奖', image: '/spaq/media/622cdccc51d5e1.webp' },
  { title: '国家高新技术企业', image: '/spaq/media/6e023aecea8896.webp' },
  { title: '与工信部共建协同攻关和体验推广中心', image: '/spaq/media/ba0cc6818a6089.webp' },
  { title: '福建省创新型民营企业100强', image: '/spaq/media/4f2e51676ade5f.webp' },
  { title: '福建环保产业百强企业', image: '/spaq/media/bc9d1dcf8d64ae.webp' },
  { title: '物联网行业领军企业', image: '/spaq/media/cfc7bbe481f81a.webp' },
  { title: '福建省新型研发机构', image: '/spaq/media/e1659613ca359e.webp' },
  { title: 'CAIA科学技术奖', image: '/spaq/media/0777a76225a0d6.webp' },
  { title: '厦门市科学技术进步奖', image: '/spaq/media/384782d5dc584d.webp' },
  { title: '天津市科学技术进步奖', image: '/spaq/media/ffea499c13352c.webp' },
  { title: '福建省产品质量和食品安全检测试剂与仪器工程技术研究中心', image: '/spaq/media/7cadede7ca896e.webp' },
  { title: '2015年度全国食品安全管理创新案例优秀奖', image: '/spaq/media/e7a9c0c8d0a42b.webp' },
]

export const sitandaoService = {
  paragraphs: [
    '全国统一服务热线：400-855-8955（按 2 号键进入售后专线，按 4 号键进入投诉建议专线）。',
    '斯坦道拥有完善的售后服务体系，设有 20 余个服务网点，并设置备品备件库，保证产品供应和服务响应的快速高效。售后服务提供 24 小时服务热线，系统、全面、持续的产品培训，严格、规范的岗前培训，专业的现场安装调试，高效的现场故障维修，贴心的电话远程指导跟进等。',
  ],
  hotline: '400-855-8955',
  note: '按 2 号键进入售后专线，按 4 号键进入投诉建议专线',
  noteEn: 'press 2 for after-sales service or 4 for complaints and suggestions',
  flowImage: '/spaq/brand/service-flow.webp',
}

export const sitandaoPrivacy = [
  '本页面说明您通过本站咨询表单提交个人信息时的处理规则。我们仅在响应您的咨询、产品选型和技术服务需求所必需的范围内收集和使用相关信息。',
  '咨询表单会收集您主动填写的姓名、联系方式、单位名称及需求说明。上述信息仅用于与您取得联系、回复咨询或安排后续技术服务，不会用于与本次咨询无关的用途。',
  '我们采取合理的安全措施保护您提交的信息。除法律法规要求或经您授权外，我们不会向无关第三方提供您的个人信息。',
  '您可以拨打全国热线 400-855-8955，要求查询、更正或删除您通过本站提交的咨询信息。',
]

export const sitandaoLegal = [
  '本网站由厦门斯坦道科学仪器股份有限公司（以下简称“斯坦道”）建设并维护，用于展示公司产品、解决方案、典型案例及公司动态等信息。',
  '本网站所刊载的文字、图片、图表、视频及其他内容，除特别注明外，其知识产权均归斯坦道或相关权利人所有。未经书面许可，任何单位或个人不得以任何方式复制、转载、修改、传播或用于商业用途。',
  '本网站所涉及的产品参数、应用案例及服务说明仅供了解参考，具体配置、技术指标和服务内容以双方签署的合同及技术协议为准。',
  '如您对本网站内容有异议或发现侵权信息，请通过全国热线 400-855-8955 与我们联系。',
]
