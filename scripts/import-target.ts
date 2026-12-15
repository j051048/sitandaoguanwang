import { getPayload } from 'payload'
import { Client } from 'pg'
import config from '../src/payload.config'
import { cleanupLegacyContent, TARGET_HIGHLIGHT_SLUGS_LIST, TARGET_SLUGS } from './content-migration'
import productsData from '../src/data/spaq/products.json'
import solutionsData from '../src/data/spaq/solutions.json'
import casesData from '../src/data/spaq/cases.json'
import newsData from '../src/data/spaq/news.json'
import materialsData from '../src/data/spaq/materials.json'
import homeData from '../src/data/spaq/home.json'
import categoriesData from '../src/data/spaq/categories.json'
import type { Article, Case, HomeHighlight, Product, Resource, Solution } from '../src/payload-types'
import {
  aboutPageDefaults,
  homePageDefaults,
  legalPageDefaults,
  researchPageDefaults,
  supportPageDefaults,
} from '../src/content/page-content'

type TargetImage = { src: string; thumb?: string; label?: string }
type TargetProduct = {
  id: string; title: string; category: Product['category']; categoryLabel: string
  subcategory: { lcid: number; label: string } | null; summary: string; cover: string
  introHtml: string; contentHtml: string; gallery: TargetImage[]; sourceUrl: string
}
type TargetSolution = {
  id: string; title: string; group: string; groupSlug: Solution['groupSlug']; summary: string
  cover: string; contentHtml: string; gallery: TargetImage[]; sourceUrl: string
}
type TargetCase = {
  id: string; title: string; group: string; groupSlug: Case['groupSlug']; date: string
  summary: string; cover: string; contentHtml: string; gallery: TargetImage[]; sourceUrl: string
}
type TargetArticle = { id: string; title: string; date: string; summary: string; cover: string; contentHtml: string; sourceUrl: string }
type TargetDocument = {
  slug: string; title: string; description: string; file: string; fileLabel: string; size: string; images: TargetImage[]
}

const products = productsData as unknown as TargetProduct[]
const solutions = solutionsData as unknown as TargetSolution[]
const cases = casesData as unknown as TargetCase[]
const articles = (newsData as unknown as TargetArticle[]).slice().sort((a, b) => b.date.localeCompare(a.date))
const documents = (materialsData as unknown as { documents: TargetDocument[] }).documents
const banners = (homeData as unknown as {
  banners: { desktop: string; mobile: string; href: string; alt: string }[]
}).banners
const categoryLabels = new Map(
  (categoriesData as unknown as { slug: string; label: string }[]).map(category => [category.slug, category.label]),
)

function splitPrice(title: string) {
  const matched = title.match(/^(.*?)\s*(￥[\d,.]+元\/[^\s]+)$/)
  return matched ? { title: matched[1], price: matched[2] } : { title, price: undefined }
}

const gallery = (images: TargetImage[]) => images.map(image => ({ imagePath: image.src, label: image.label || null }))
const stamp = '2026-12-15T00:00:00.000Z'
const evidence = '根据厦门斯坦道科学仪器股份有限公司官网公开资料整理。'
if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required for the content import.')

const payload = await getPayload({ config })

// 旧站/旧 CMS 遗留文档必须在导入前清理，否则它们会继续被 Payload 读出来。
// 迁移时间之前的文档视为旧站内容；迁移后新建/自动导入的文档不受影响。
const cleanupClient = new Client({ connectionString: process.env.DATABASE_URL })
await cleanupClient.connect()
let legacyCleanup: Record<string, number>
try {
  legacyCleanup = await cleanupLegacyContent(cleanupClient)
} finally {
  await cleanupClient.end()
}

const existingUsers = await payload.find({ collection: 'users', limit: 1, overrideAccess: true })
if (!existingUsers.totalDocs) {
  if (!process.env.SEED_ADMIN_EMAIL || !process.env.SEED_ADMIN_PASSWORD || process.env.SEED_ADMIN_PASSWORD.length < 14) {
    throw new Error('Set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD (14+ characters).')
  }
  await payload.create({
    collection: 'users',
    overrideAccess: true,
    data: {
      name: '网站管理员',
      email: process.env.SEED_ADMIN_EMAIL,
      password: process.env.SEED_ADMIN_PASSWORD,
      role: 'admin',
    },
  })
}
const solutionByGroup = new Map<string, number[]>()
const created: Record<string, number> = {}
const retired: Record<string, number> = {}
const syncedPageCopy: string[] = []

const existingSolutions = await payload.find({
  collection: 'solutions', limit: 500, pagination: false, overrideAccess: true, draft: true,
})
const existingProducts = await payload.find({
  collection: 'products', limit: 500, pagination: false, overrideAccess: true, draft: true,
})
const existingCases = await payload.find({
  collection: 'cases', limit: 500, pagination: false, overrideAccess: true, draft: true,
})
const existingArticles = await payload.find({
  collection: 'articles', limit: 500, pagination: false, overrideAccess: true, draft: true,
})
const existingResources = await payload.find({
  collection: 'resources', limit: 500, pagination: false, overrideAccess: true, draft: true,
})
const existingHighlights = await payload.find({
  collection: 'home-highlights', limit: 50, pagination: false, overrideAccess: true, draft: true,
})

const isRetiredTargetDoc = (slug: string | null | undefined, target: string[]) =>
  Boolean(slug && /^[0-9]+$/.test(slug) && !target.includes(slug))

async function removeRetiredTargetDocs<T extends { id: number | string; slug?: string | null }>(
  collection: 'solutions' | 'products' | 'cases' | 'articles',
  docs: T[],
  target: string[],
): Promise<T[]> {
  for (const doc of docs) {
    if (!isRetiredTargetDoc(doc.slug, target)) continue
    await payload.delete({ collection, id: doc.id, overrideAccess: true })
    retired[collection] = (retired[collection] || 0) + 1
  }
  return docs.filter(doc => !isRetiredTargetDoc(doc.slug, target))
}

const retainedSolutions = await removeRetiredTargetDocs('solutions', existingSolutions.docs, TARGET_SLUGS.solutions)
const retainedProducts = await removeRetiredTargetDocs('products', existingProducts.docs, TARGET_SLUGS.products)
const retainedCases = await removeRetiredTargetDocs('cases', existingCases.docs, TARGET_SLUGS.cases)
const retainedArticles = await removeRetiredTargetDocs('articles', existingArticles.docs, TARGET_SLUGS.articles)
for (const doc of existingHighlights.docs) {
  const isTargetHighlight = Boolean(doc.slug && /^home-banner-\d+$/.test(doc.slug))
  if (!isTargetHighlight || TARGET_HIGHLIGHT_SLUGS_LIST.includes(doc.slug!)) continue
  await payload.delete({ collection: 'home-highlights', id: doc.id, overrideAccess: true })
  retired['home-highlights'] = (retired['home-highlights'] || 0) + 1
}
const retainedHighlights = existingHighlights.docs.filter(doc =>
  !(doc.slug && /^home-banner-\d+$/.test(doc.slug) && !TARGET_HIGHLIGHT_SLUGS_LIST.includes(doc.slug)),
)

for (const doc of retainedSolutions) {
  solutionByGroup.set(doc.groupSlug, [...(solutionByGroup.get(doc.groupSlug) || []), doc.id])
}

for (const [index, item] of solutions.entries()) {
  const found = retainedSolutions.find(doc => doc.slug === item.id)
  if (found) {
    created.solutions = (created.solutions || 0) + 1
    continue
  }
  const doc = await payload.create({
    collection: 'solutions', context: { seed: true }, overrideAccess: true,
    data: {
      title: item.title, slug: item.id, description: item.summary, evidence,
      groupSlug: item.groupSlug, subtitle: item.group, imagePath: item.cover,
      coverAlt: item.title, contentHtml: item.contentHtml, gallery: gallery(item.gallery),
      sourceUrl: item.sourceUrl || undefined, sortOrder: index, reviewStatus: 'approved',
      _status: 'published',
    },
  })
  solutionByGroup.set(doc.groupSlug, [...(solutionByGroup.get(doc.groupSlug) || []), doc.id])
  created.solutions = (created.solutions || 0) + 1
}

const categoryGroups: Record<Product['category'], string> = {
  walk: 'ocean', 'in-situ': 'ocean', estuary: 'ocean', 'food-safety': 'food-safety',
}
const featuredProductIds = new Set(['422', '42', '378', '373', '371', '366'])
for (const [index, item] of products.entries()) {
  const featured = index === 0 || featuredProductIds.has(item.id)
  const found = retainedProducts.find(doc => doc.slug === item.id)
  if (found) {
    await payload.update({
      collection: 'products', id: found.id, context: { seed: true }, overrideAccess: true,
      data: {
        solutions: solutionByGroup.get(categoryGroups[item.category]) || [],
        sortOrder: index,
        featured,
      },
    })
    created.products = (created.products || 0) + 1
    continue
  }
  const named = splitPrice(item.title)
  await payload.create({
    collection: 'products', context: { seed: true }, overrideAccess: true,
    data: {
      title: named.title, slug: item.id, description: item.summary, evidence,
      category: item.category, subcategory: item.subcategory?.label as Product['subcategory'] || null,
      model: null, price: named.price, productKind: 'hardware', availability: 'consult',
      imagePath: item.cover, coverAlt: item.title, introHtml: item.introHtml, contentHtml: item.contentHtml,
      gallery: gallery(item.gallery), sourceUrl: item.sourceUrl || undefined,
      solutions: solutionByGroup.get(categoryGroups[item.category]) || [], sortOrder: index,
      featured,
      reviewStatus: 'approved', _status: 'published',
    },
  })
  created.products = (created.products || 0) + 1
}

for (const [index, item] of cases.entries()) {
  if (retainedCases.some(doc => doc.slug === item.id)) {
    created.cases = (created.cases || 0) + 1
    continue
  }
  await payload.create({
    collection: 'cases', context: { seed: true }, overrideAccess: true,
    data: {
      title: item.title, slug: item.id, description: item.summary, evidence,
      groupSlug: item.groupSlug, date: item.date, kind: 'application', location: item.group,
      imagePath: item.cover, coverAlt: item.title, contentHtml: item.contentHtml,
      gallery: item.gallery.map(image => ({ imagePath: image.src, caption: image.label || null })),
      solutions: solutionByGroup.get(item.groupSlug) || [], authorization: '厦门斯坦道官网公开案例资料',
      sourceUrl: item.sourceUrl || undefined, sortOrder: index, reviewStatus: 'approved', _status: 'published',
    },
  })
  created.cases = (created.cases || 0) + 1
}

for (const [index, item] of articles.entries()) {
  if (retainedArticles.some(doc => doc.slug === item.id)) {
    created.articles = (created.articles || 0) + 1
    continue
  }
  await payload.create({
    collection: 'articles', context: { seed: true }, overrideAccess: true,
    data: {
      title: item.title, slug: item.id, description: item.summary, evidence,
      category: 'company', publishedDate: new Date(`${item.date}T00:00:00.000Z`).toISOString(),
      imagePath: item.cover, coverAlt: item.title, contentHtml: item.contentHtml,
      sourceUrl: item.sourceUrl || undefined, sortOrder: index, reviewStatus: 'approved', _status: 'published',
    },
  })
  created.articles = (created.articles || 0) + 1
}

for (const [index, item] of documents.entries()) {
  if (existingResources.docs.some(doc => doc.slug === item.slug)) {
    created.resources = (created.resources || 0) + 1
    continue
  }
  await payload.create({
    collection: 'resources', context: { seed: true }, overrideAccess: true,
    data: {
      title: item.title, slug: item.slug, description: item.description, evidence,
      fileUrl: item.file, fileLabel: item.fileLabel, fileSize: item.size,
      imagePath: item.images[0]?.src || null, images: gallery(item.images),
      sourceUrl: 'https://www.spaq.com.cn/Download/', sortOrder: index,
      reviewStatus: 'approved', _status: 'published',
    },
  })
  created.resources = (created.resources || 0) + 1
}

for (const [index, banner] of banners.entries()) {
  const slug = `home-banner-${index + 1}`
  const href = banner.href
  const product = products.find(item => `/products/${item.id}` === href)
  const categorySlug = href.startsWith('/products/category/') ? href.split('/').pop() : ''
  const description = product?.summary || categoryLabels.get(categorySlug || '') ||
    '斯坦道科学仪器 · 海洋监测与食品安全检测解决方案'
  const data: Omit<HomeHighlight, 'id' | 'createdAt' | 'updatedAt'> = {
    title: banner.alt, slug, description, evidence, linkType: 'custom',
    customHref: href, imagePath: banner.desktop, mobileImagePath: banner.mobile,
    imageAlt: banner.alt, sortOrder: index, sourceUrl: 'https://www.spaq.com.cn/',
    reviewStatus: 'approved', _status: 'published',
  }
  const found = retainedHighlights.find(doc => doc.slug === slug)
  if (found) {
    await payload.update({ collection: 'home-highlights', id: found.id, context: { seed: true }, overrideAccess: true, data })
  } else {
    await payload.create({ collection: 'home-highlights', context: { seed: true }, overrideAccess: true, data })
  }
  created['home-highlights'] = (created['home-highlights'] || 0) + 1
}

await payload.updateGlobal({
  slug: 'site-settings', overrideAccess: true,
  data: {
    companyName: '厦门斯坦道科学仪器股份有限公司',
    partnerName: '厦门转识成智海洋科技有限公司',
    phone: '400-855-8955',
    salesPhone: '18655409318',
    fax: '0592-3921198',
    email: '',
    address: '厦门市思明区软件园二期望海路23号',
    labAddress: '',
    icp: '闽ICP备05026503号-1',
    securityRegistration: '',
  },
})

// Page copy lives in globals. Seed only when the global is still empty so that
// an editor's saved changes are never overwritten by re-running this import.
const seededPageContent: string[] = []

const existingHome = await payload.findGlobal({ slug: 'home-page', depth: 0, overrideAccess: true })
if (!existingHome?.heroTitleZh || !existingHome.milestones?.length) {
  const { heroImage, aboutImage, qrImage, featuredCaseSlugs, ...rest } = homePageDefaults
  const featured = await payload.find({
    collection: 'cases', where: { slug: { in: featuredCaseSlugs } }, limit: 10, depth: 0,
    draft: true, overrideAccess: true,
  })
  await payload.updateGlobal({
    slug: 'home-page', overrideAccess: true, context: { seed: true },
    data: {
      ...rest,
      heroImagePath: heroImage,
      aboutImagePath: aboutImage,
      qrImagePath: qrImage,
      featuredCases: featured.docs.map(doc => doc.id),
    },
  })
  seededPageContent.push('home-page')
}

const existingAbout = await payload.findGlobal({ slug: 'about-page', depth: 0, overrideAccess: true })
if (!existingAbout?.profileHeadingZh || !existingAbout.profileZh?.length) {
  const { profileImage, profileZh, profileEn, honors, ...rest } = aboutPageDefaults
  await payload.updateGlobal({
    slug: 'about-page', overrideAccess: true, context: { seed: true },
    data: {
      ...rest,
      profileImagePath: profileImage,
      profileZh: profileZh.map(text => ({ text })),
      profileEn: profileEn.map(text => ({ text })),
      honors: honors.map(item => ({ title: item.title, imagePath: item.image })),
    },
  })
  seededPageContent.push('about-page')
}

const existingResearch = await payload.findGlobal({ slug: 'research-page', depth: 0, overrideAccess: true })
if (!existingResearch?.directionsTitleZh) {
  const { focusImage, ...rest } = researchPageDefaults
  await payload.updateGlobal({
    slug: 'research-page', overrideAccess: true, context: { seed: true },
    data: { ...rest, focusImagePath: focusImage },
  })
  seededPageContent.push('research-page')
}

const existingSupport = await payload.findGlobal({ slug: 'support-page', depth: 0, overrideAccess: true })
if (!existingSupport?.networkTitleZh) {
  const { flowImage, ...rest } = supportPageDefaults
  await payload.updateGlobal({
    slug: 'support-page', overrideAccess: true, context: { seed: true },
    data: { ...rest, flowImagePath: flowImage },
  })
  seededPageContent.push('support-page')
}

const existingLegal = await payload.findGlobal({ slug: 'legal-pages', depth: 0, overrideAccess: true })
if (!existingLegal?.termsTitle) {
  await payload.updateGlobal({
    slug: 'legal-pages', overrideAccess: true, context: { seed: true },
    data: {
      termsTitle: legalPageDefaults.terms.zh.title,
      termsIntro: legalPageDefaults.terms.zh.intro,
      termsEffective: legalPageDefaults.terms.zh.effective,
      termsSections: legalPageDefaults.terms.zh.sections.map(section => ({
        heading: section.heading,
        text: section.paragraphs.join('\n\n'),
      })),
      termsTitleEn: legalPageDefaults.terms.en.title,
      termsIntroEn: legalPageDefaults.terms.en.intro,
      termsEffectiveEn: legalPageDefaults.terms.en.effective,
      termsSectionsEn: legalPageDefaults.terms.en.sections.map(section => ({
        heading: section.heading,
        text: section.paragraphs.join('\n\n'),
      })),
      privacySections: legalPageDefaults.privacy.zh.map(section => ({
        heading: section.heading,
        text: section.paragraphs.join('\n\n'),
      })),
      privacySectionsEn: legalPageDefaults.privacy.en.map(section => ({
        heading: section.heading,
        text: section.paragraphs.join('\n\n'),
      })),
    },
  })
  seededPageContent.push('legal-pages')
}

// 已部署站点保存过的页面文案不会因为代码里默认值更新而自动变化。
// 只替换仍带旧业务范围/旧栏目名的字段，避免覆盖编辑自行改过的其他内容。
const LEGACY_PAGE_COPY = /海水养殖|养殖尾水|养殖水体|地表水|地下水|湖库|饮用水源|水环境|surface-water|groundwater|aquaculture|surface water|water quality|water-quality|water environment|drinking water|应用案例/i
const copyValue = (value: unknown) => JSON.stringify(value ?? '')

const homePatch: Record<string, unknown> = {}
if (existingHome?.heroTitleZh) {
  const fields = [
    'seoDescription', 'heroDescriptionZh', 'heroDescriptionEn',
    'capabilitiesIntroZh', 'capabilitiesIntroEn', 'milestones',
    'casesTitleZh', 'casesTitleEn', 'aboutCopyZh', 'aboutCopyEn',
  ] as const
  for (const field of fields) {
    if (LEGACY_PAGE_COPY.test(copyValue(existingHome[field]))) homePatch[field] = homePageDefaults[field]
  }
}
if (Object.keys(homePatch).length) {
  await payload.updateGlobal({
    slug: 'home-page', overrideAccess: true, context: { seed: true },
    data: homePatch as Parameters<typeof payload.updateGlobal>[0]['data'],
  })
  syncedPageCopy.push('home-page')
}

const aboutPatch: Record<string, unknown> = {}
if (existingAbout?.profileHeadingZh) {
  const fields = ['coreDescriptionZh', 'coreDescriptionEn', 'historyDescriptionZh', 'historyDescriptionEn', 'capabilities'] as const
  for (const field of fields) {
    if (LEGACY_PAGE_COPY.test(copyValue(existingAbout[field]))) aboutPatch[field] = aboutPageDefaults[field]
  }
}
if (Object.keys(aboutPatch).length) {
  await payload.updateGlobal({
    slug: 'about-page', overrideAccess: true, context: { seed: true },
    data: aboutPatch as Parameters<typeof payload.updateGlobal>[0]['data'],
  })
  syncedPageCopy.push('about-page')
}

const researchPatch: Record<string, unknown> = {}
if (existingResearch?.directionsTitleZh) {
  if (LEGACY_PAGE_COPY.test(copyValue(existingResearch.directions))) {
    researchPatch.directions = researchPageDefaults.directions
  }
}
if (Object.keys(researchPatch).length) {
  await payload.updateGlobal({
    slug: 'research-page', overrideAccess: true, context: { seed: true },
    data: researchPatch as Parameters<typeof payload.updateGlobal>[0]['data'],
  })
  syncedPageCopy.push('research-page')
}

console.log(JSON.stringify({
  stamp, created,
  legacyCleanup,
  retired,
  seededPageContent,
  syncedPageCopy,
  siteSettings: 'updated',
  sample: { solution: created.solutions, product: created.products, case: created.cases, article: created.articles },
}, null, 2))
await payload.destroy()
process.exit(0)
