import { record, signal } from './runtime-metrics'
import net from 'node:net'
import { cacheLife, cacheTag } from 'next/cache'
import productSeeds from '@/data/products.json'
import { articleSeeds, caseSeeds, solutionSeeds } from '@/data/editorial'
import { company } from './constants'
import { createDatabaseProbe } from './database-probe'
import { highlightsConfigured, loadPublishedData, type ContentStatus } from './catalog-policy'
import { cardImageURL, safeImageOf, safeProductImageOf } from './content-image'
import { buildBuiltinSchoolProduct, isBuiltinSchoolProductSlug, mergeBuiltinSchoolProducts, sanitizePublicProduct } from './public-product-guard'
import type { Article, Case, HomeHighlight, Product, Resource, Solution } from '@/payload-types'

function fallbackCatalog(): {
  products: Product[]
  solutions: Solution[]
  cases: Case[]
  articles: Article[]
  resources: Resource[]
} {
  const fallbackSolutions: Solution[] = solutionSeeds.map((seed, i) => ({
    id: i + 1,
    title: seed.title,
    slug: seed.slug,
    subtitle: seed.subtitle,
    description: seed.description,
    icon: seed.icon,
    audience: seed.audience,
    painPoints: seed.painPoints.map(text => ({ text })),
    benefits: seed.benefits.map(text => ({ text })),
    steps: seed.steps.map(text => ({ text })),
    sections: seed.sections,
    sortOrder: i,
    _status: 'published',
    reviewStatus: 'approved',
    imagePath: ['/images/inspection.webp', '/images/field.webp', '/images/agriculture.webp', '/images/hero.webp', '/images/efd-f1560.webp', '/images/platform.webp'][i % 6] || '/images/hero.webp',
    createdAt: '2026-09-16T00:00:00.000Z',
    updatedAt: '2026-09-16T00:00:00.000Z',
  }))

  const solutionMap = Object.fromEntries(fallbackSolutions.map(s => [s.slug, s.id]))

  const fallbackProducts: Product[] = productSeeds.map((p, i) => ({
    id: i + 1,
    title: p.title,
    slug: p.slug,
    model: p.model,
    category: p.category as Product['category'],
    description: p.description,
    imagePath: p.imagePath,
    sourceUrl: p.sourceUrl,
    evidence: p.evidence,
    parameters: p.parameters,
    applications: (p.applications || []).map(text => ({ text })),
    sections: p.sections,
    sortOrder: p.sortOrder,
    featured: p.featured,
    availability: (p.availability || 'consult') as Product['availability'],
    solutions: (p.solutionSlugs || []).map(slug => solutionMap[slug]).filter(Boolean) as any,
    _status: 'published',
    reviewStatus: 'approved',
    createdAt: '2026-09-16T00:00:00.000Z',
    updatedAt: '2026-09-16T00:00:00.000Z',
  }))

  const fallbackCases: Case[] = caseSeeds.map((c, i) => ({
    id: i + 1,
    title: c.title,
    slug: c.slug,
    kind: c.kind as Case['kind'],
    location: c.location,
    imagePath: c.imagePath || ['/images/agriculture.webp', '/images/platform.webp', '/images/building.webp', '/images/field.webp', '/images/inspection.webp', '/images/hero.webp'][i % 6],
    description: c.description,
    solutions: (c.solutions || []).map((slug: string) => solutionMap[slug]).filter(Boolean) as any,
    sections: c.sections,
    gallery: c.gallery ? c.gallery.map(item => ({ imagePath: item.imagePath, caption: item.caption })) : [],
    authorization: '官方公开实践案例',
    _status: 'published',
    reviewStatus: 'approved',
    createdAt: '2026-09-16T00:00:00.000Z',
    updatedAt: '2026-09-16T00:00:00.000Z',
  }))

  const fallbackArticles: Article[] = articleSeeds.map((seed, i) => ({
    id: i + 1,
    title: seed.title,
    slug: seed.slug,
    description: seed.description,
    category: seed.category as Article['category'],
    imagePath: ['/images/field.webp', '/images/platform.webp', '/images/inspection.webp', '/images/efd-f1560.webp', '/images/building.webp', '/images/hero.webp', '/images/agriculture.webp'][i % 7] || '/images/hero.webp',
    publishedDate: '2026-09-16T00:00:00.000Z',
    sortOrder: i,
    sections: seed.sections,
    _status: 'published',
    reviewStatus: 'approved',
    createdAt: '2026-09-16T00:00:00.000Z',
    updatedAt: '2026-09-16T00:00:00.000Z',
  }))

  return {
    products: fallbackProducts,
    solutions: fallbackSolutions,
    cases: fallbackCases,
    articles: fallbackArticles,
    resources: [],
  }
}

export const getCMS = async () => {
  const [{ getPayload }, { default: config }] = await Promise.all([
    import('payload'),
    import('@payload-config'),
  ])
  return getPayload({ config })
}

const database = createDatabaseProbe(probeDatabase)

/**
 * 数据库不可达时，Payload 初始化失败会以 `undefined` 抛出未处理的 rejection，
 * 并在每次请求重复尝试连接。这里先用一次轻量 TCP 探测判断可用性，
 * 失败后每 30 秒重试；已配置数据库的站点不回退到种子内容。
 */
function probeDatabase(url: string, timeoutMs = 1500) {
  return new Promise<boolean>(resolve => {
    let settled = false
    let socket: net.Socket
    const finish = (reachable: boolean) => {
      if (settled) return
      settled = true
      socket?.destroy()
      resolve(reachable)
    }
    try {
      const parsed = new URL(url)
      socket = net.connect({ host: parsed.hostname, port: Number(parsed.port || 5432) })
    } catch {
      resolve(false)
      return
    }
    socket.setTimeout(timeoutMs, () => finish(false))
    socket.once('connect', () => finish(true))
    socket.once('error', () => finish(false))
  })
}

type CatalogData = ReturnType<typeof fallbackCatalog>
export type Catalog = CatalogData & { status: ContentStatus }

const emptyCatalog = (): CatalogData => ({ products: [], solutions: [], cases: [], articles: [], resources: [] })
function reportDatabaseFailure() {
  signal('catalog_unavailable',true)
  database.markUnavailable()
  console.warn('[catalog] CMS 暂不可用，已隐藏动态目录与联系信息；30 秒后重试。')
}

const baseSelect = { title: true, slug: true, description: true, image: true, imagePath: true,
  updatedAt: true, featured: true, sortOrder: true, _status: true } as const
const translated = { ...baseSelect, englishTitle: true, englishDescription: true } as const
const cards = {
  products: { ...translated, model: true, category: true, productKind: true, deployment: true, softwareVersion: true,
    availability: true, applications: true, solutions: true },
  solutions: { ...translated, subtitle: true, audience: true, icon: true, painPoints: true, benefits: true },
  cases: { ...translated, kind: true, location: true, solutions: true, products: true },
  articles: { ...translated, publishedDate: true, category: true, solutions: true },
  resources: { ...baseSelect, products: true, file: true, versionLabel: true },
} as const
type Section = keyof typeof cards
const populate = {
  media: { url: true, updatedAt: true, width: true, height: true, sizes: { card: true }, mimeType: true, filename: true, alt: true, filesize: true },
  products: { slug: true }, solutions: { slug: true },
} as const
type View = 'cards' | 'search' | 'compare' | 'sitemap'
const published = { _status: { equals: 'published' } } as const

// The CLI measures these exact queries against the same disposable data as the HTTP tests.
export async function readView(cms: Awaited<ReturnType<typeof getCMS>>, view: View): Promise<CatalogData> {
  const query = { pagination: false, depth: view === 'search' || view === 'sitemap' ? 0 : 1,
    populate, sort: 'sortOrder', draft: false, overrideAccess: false, where: published } as const
  const result = emptyCatalog()
  const sections: Section[] = view === 'compare' ? ['products'] : ['products','solutions','cases','articles','resources']
  await Promise.all(sections.map(async collection => {
    if (view === 'search' && collection === 'resources') return
    const select = view === 'sitemap'
      ? { slug: true, updatedAt: true, ...(collection === 'products' ? {category: true} : {}) } as const
      : { ...cards[collection],
        ...(view === 'search' ? { sections: true, englishBody: true } as const : {}),
        ...(collection === 'products' && view !== 'cards' ? { parameters: true, principle: true, features: true } as const : {}),
      }
    const data = await cms.find({ ...query, collection, select })
    const docs = collection === 'products' ? data.docs.map(doc => sanitizePublicProduct(doc)) : data.docs
    Object.assign(result, { [collection]: docs })
  }))
  if (result.products.length > 0) {
    result.products = mergeBuiltinSchoolProducts(result.products, result.solutions)
  }
  return result
}

export async function readDetail(cms: Awaited<ReturnType<typeof getCMS>>, collection: Section, slug: string) {
  const data = await cms.find({ collection, limit: 1, depth: 1, populate, draft: false, overrideAccess: false,
    where: { ...published, slug: { equals: slug } } })
  const doc = data.docs[0] ?? null
  if (!doc && collection === 'products' && isBuiltinSchoolProductSlug(slug)) {
    const anyExisting = await cms.find({ collection: 'products', limit: 1, depth: 0, draft: false, overrideAccess: false, where: published, select: { slug: true } })
    if (anyExisting.totalDocs > 0) {
      const sols = await cms.find({ collection: 'solutions', pagination: false, depth: 0, draft: false, overrideAccess: false, where: published, select: { slug: true } })
      return buildBuiltinSchoolProduct(slug, sols.docs)
    }
  }
  return doc && collection === 'products' ? sanitizePublicProduct(doc) : doc
}

async function timed<T>(name: string, fn: () => Promise<T>) {
  const start = performance.now()
  try {
    const value = await fn()
    record('catalog.' + name,performance.now()-start)
    signal('catalog_unavailable',false)
    signal('catalog_' + name,false)
    return value
  } catch (error) {
    record('catalog.' + name,performance.now()-start,'read')
    signal('catalog_' + name,true)
    throw error
  }
}

export async function getCatalog(view: View = 'cards'): Promise<Catalog> {
  'use cache'
  cacheLife({ stale: 30, revalidate: 30, expire: 300 })
  cacheTag('catalog')
  return loadPublishedData({
    configured: Boolean(process.env.DATABASE_URL),
    usable: () => database.usable(process.env.DATABASE_URL),
    seeds: fallbackCatalog, empty: emptyCatalog, onFailure: reportDatabaseFailure,
    load: () => timed(view,async () => readView(await getCMS(),view)),
  })
}

export function getCatalogSummary() { return getCatalog('sitemap') }

export async function getDetail<K extends Section>(collection: K, slug: string): Promise<CatalogData[K][number] | null> {
  'use cache'
  cacheLife({ stale: 30, revalidate: 30, expire: 300 })
  cacheTag('catalog')
  if (!process.env.DATABASE_URL) return fallbackCatalog()[collection].find(p => p.slug === slug) ?? null
  if (!(await database.usable(process.env.DATABASE_URL))) throw new Error('Content temporarily unavailable')
  return timed('detail',async () => readDetail(await getCMS(),collection,slug))
}

export type HomeHighlightsResult = { configured: boolean; items: HomeHighlight[] }

export async function getHomeHighlights(): Promise<HomeHighlightsResult> {
  'use cache'
  cacheLife({ stale: 30, revalidate: 30, expire: 300 })
  cacheTag('catalog')
  if (!process.env.DATABASE_URL) return { configured: false, items: [] }
  try {
    const cms = await getCMS()
    const [history, published] = await Promise.all([
      cms.count({ collection: 'audit-logs', overrideAccess: true, where: { collection: { equals: 'home-highlights' }, action: { equals: 'publish' } } }),
      cms.find({ collection: 'home-highlights', pagination: false, depth: 1, sort: 'sortOrder', overrideAccess: false, where: { _status: { equals: 'published' } } }),
    ])
    return { configured: highlightsConfigured(published.docs.length, history.totalDocs), items: published.docs as HomeHighlight[] }
  } catch (error) {
    // Never resurrect the old built-in slides after an editor has configured this collection.
    // With a DB configured but temporarily unreachable, show the explicit 'updating' state.
    console.warn('[catalog] 首页轮播读取失败，暂停展示轮播。', error instanceof Error ? error.name : 'unknown')
    return { configured: true, items: [] }
  }
}

export type SiteSettings = {
  companyName: string
  phone: string
  email: string
  address: string
  labAddress: string
  icp: string
  securityRegistration: string
  status: ContentStatus
}
type SettingsData = Omit<SiteSettings, 'status'>

export async function getSettings(): Promise<SiteSettings> {
  'use cache'
  cacheLife({ stale: 30, revalidate: 30, expire: 300 })
  cacheTag('catalog')
  cacheTag('site-settings')
  return loadPublishedData<SettingsData>({
    configured: Boolean(process.env.DATABASE_URL),
    usable: () => database.usable(process.env.DATABASE_URL),
    seeds: () => ({ companyName: company.name, phone: company.phone, email: company.email, address: company.address, labAddress: company.laboratory, icp: company.icp, securityRegistration: company.security }),
    empty: () => ({ companyName: company.name, phone: '', email: '', address: '', labAddress: '', icp: '', securityRegistration: '' }),
    onFailure: reportDatabaseFailure,
    load: async () => {
      const settings = await (await getCMS()).findGlobal({ slug: 'site-settings', overrideAccess: false })
      return { companyName: settings.companyName || '', phone: settings.phone || '', email: settings.email || '', address: settings.address || '', labAddress: settings.labAddress || '', icp: settings.icp || '', securityRegistration: settings.securityRegistration || '' }
    },
  })
}

export function imageOf(doc: { image?: unknown; imagePath?: string | null }, fallback?: string) {
  return safeImageOf(doc, process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3399', fallback)
}

export function productCardImageOf(doc: Parameters<typeof productImageOf>[0]) {
  return cardImageURL(doc.image, process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3399') || productImageOf(doc)
}

export function productImageOf(doc: { slug: string; image?: unknown; imagePath?: string | null }) {
  return safeProductImageOf(doc, process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3399')
}

export function relatedTo(relation: unknown, id: number) {
  return Array.isArray(relation) && relation.some(value => (typeof value === 'object' && value !== null ? value.id : value) === id)
}
