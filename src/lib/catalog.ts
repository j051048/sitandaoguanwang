import { record, signal } from './runtime-metrics'
import net from 'node:net'
import { cacheLife, cacheTag } from 'next/cache'
import { createDatabaseProbe } from './database-probe'
import { highlightsConfigured, loadPublishedData, type ContentStatus } from './catalog-policy'
import { cardImageURL, safeImageOf, safeProductImageOf } from './content-image'
import { sitandaoCatalog, sitandaoHomeHighlights, sitandaoSettings } from './sitandao'
import { mapArticle, mapCase, mapProduct, mapSolution } from './sitandao-cms'
import type { Article, Case, HomeHighlight, Product, Resource, Solution } from '@/payload-types'

type CatalogData = {
  products: Product[]
  solutions: Solution[]
  cases: Case[]
  articles: Article[]
  resources: Resource[]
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

export type Catalog = CatalogData & { status: ContentStatus }

const emptyCatalog = (): CatalogData => ({ products: [], solutions: [], cases: [], articles: [], resources: [] })
function reportDatabaseFailure() {
  signal('catalog_unavailable', true)
  database.markUnavailable()
  console.warn('[catalog] CMS 暂不可用，已切换至内置发布快照；30 秒后重试。')
}

const baseSelect = { title: true, slug: true, description: true, image: true, imagePath: true,
  updatedAt: true, featured: true, sortOrder: true, _status: true } as const
const translated = { ...baseSelect, englishTitle: true, englishDescription: true } as const
const cards = {
  products: { ...translated, model: true, category: true, productKind: true, deployment: true, softwareVersion: true,
    availability: true, applications: true, solutions: true, price: true, subcategory: true, introHtml: true,
    contentHtml: true, gallery: true, sourceUrl: true },
  solutions: { ...translated, groupSlug: true, subtitle: true, audience: true, icon: true, painPoints: true,
    benefits: true, contentHtml: true, gallery: true, sourceUrl: true },
  cases: { ...translated, groupSlug: true, date: true, kind: true, location: true, solutions: true, products: true,
    contentHtml: true, gallery: true, sourceUrl: true },
  articles: { ...translated, publishedDate: true, category: true, solutions: true, contentHtml: true, sourceUrl: true },
  resources: { ...baseSelect, products: true, file: true, fileUrl: true, fileLabel: true, fileSize: true,
    images: true, versionLabel: true, sourceUrl: true },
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
      ? { slug: true, updatedAt: true, ...(collection === 'products' ? { category: true } : {}) } as const
      : { ...cards[collection],
        ...(view === 'search' ? { sections: true, englishBody: true } as const : {}),
        ...(collection === 'products' && view !== 'cards' ? { parameters: true, principle: true, features: true } as const : {}),
      }
    const data = await cms.find({ ...query, collection, select })
    Object.assign(result, { [collection]: data.docs })
  }))
  return result
}

export async function readDetail(cms: Awaited<ReturnType<typeof getCMS>>, collection: Section, slug: string) {
  const data = await cms.find({ collection, limit: 1, depth: 1, populate, draft: false, overrideAccess: false,
    where: { ...published, slug: { equals: slug } } })
  return data.docs[0] ?? null
}

/** Map CMS records to the presentation shape consumed by the existing public pages. */
async function liveCatalog(view: View): Promise<CatalogData> {
  const cms = await getCMS()
  const raw = await readView(cms, view)
  // Sitemap routes only read slug/updatedAt; the presentation mappers need the
  // full cards selection and would receive undefined for omitted fields.
  if (view === 'sitemap') return raw as unknown as CatalogData
  return {
    products: raw.products.map(doc => mapProduct(doc as Product)),
    solutions: raw.solutions.map(doc => mapSolution(doc as Solution)),
    cases: raw.cases.map(doc => mapCase(doc as Case)),
    articles: raw.articles.map(doc => mapArticle(doc as Article)),
    resources: raw.resources,
  } as unknown as CatalogData
}

async function liveDetail<K extends Section>(collection: K, slug: string): Promise<{ doc: CatalogData[K][number] | null }> {
  const cms = await getCMS()
  const raw = await readDetail(cms, collection, slug)
  if (!raw) return { doc: null }
  let doc: unknown = raw
  if (collection === 'products') doc = mapProduct(raw as Product)
  else if (collection === 'solutions') doc = mapSolution(raw as Solution)
  else if (collection === 'cases') doc = mapCase(raw as Case)
  else if (collection === 'articles') doc = mapArticle(raw as Article)
  return { doc: doc as CatalogData[K][number] }
}

function staticCatalog(): CatalogData {
  return sitandaoCatalog() as unknown as CatalogData
}

async function timed<T>(name: string, fn: () => Promise<T>) {
  const start = performance.now()
  try {
    const value = await fn()
    record('catalog.' + name, performance.now() - start)
    signal('catalog_unavailable', false)
    signal('catalog_' + name, false)
    return value
  } catch (error) {
    record('catalog.' + name, performance.now() - start, 'read')
    signal('catalog_' + name, true)
    throw error
  }
}

const configured = () => Boolean(process.env.DATABASE_URL)
const usable = () => database.usable(process.env.DATABASE_URL)

export async function getCatalog(view: View = 'cards'): Promise<Catalog> {
  'use cache'
  cacheLife({ stale: 30, revalidate: 30, expire: 300 })
  cacheTag('catalog')
  return loadPublishedData({
    configured: configured(),
    usable,
    load: () => timed('catalog', () => liveCatalog(view)),
    seeds: staticCatalog,
    empty: emptyCatalog,
    onFailure: reportDatabaseFailure,
    fallback: true,
  })
}

export function getCatalogSummary() { return getCatalog('sitemap') }

export async function getDetail<K extends Section>(collection: K, slug: string): Promise<CatalogData[K][number] | null> {
  'use cache'
  cacheLife({ stale: 30, revalidate: 30, expire: 300 })
  cacheTag('catalog')
  const result = await loadPublishedData({
    configured: configured(),
    usable,
    load: () => timed('detail', () => liveDetail(collection, slug)),
    seeds: () => ({ doc: staticCatalog()[collection].find(page => page.slug === slug) ?? null }),
    empty: () => ({ doc: null }),
    onFailure: reportDatabaseFailure,
    fallback: true,
  })
  return result.doc
}

export type HomeHighlightsResult = { configured: boolean; items: HomeHighlight[] }

export async function getHomeHighlights(): Promise<HomeHighlightsResult> {
  'use cache'
  cacheLife({ stale: 30, revalidate: 30, expire: 300 })
  cacheTag('catalog')
  const result = await loadPublishedData({
    configured: configured(),
    usable,
    load: async (): Promise<HomeHighlightsResult> => {
      const cms = await getCMS()
      const data = await cms.find({ collection: 'home-highlights', limit: 6, depth: 2, draft: false,
        overrideAccess: false, where: published, sort: 'sortOrder', populate })
      return { configured: highlightsConfigured(data.totalDocs, 0), items: data.docs }
    },
    seeds: (): HomeHighlightsResult => ({ configured: true, items: sitandaoHomeHighlights }),
    empty: (): HomeHighlightsResult => ({ configured: false, items: [] }),
    onFailure: reportDatabaseFailure,
    fallback: true,
  })
  return { configured: result.configured, items: result.items }
}

export type SiteSettings = {
  companyName: string
  partnerName: string
  phone: string
  salesPhone: string
  hotline: string
  fax: string
  email: string
  address: string
  labAddress: string
  icp: string
  securityRegistration: string
  status: ContentStatus
}
type SiteSettingsData = Omit<SiteSettings, 'status'>

const staticSettings = (): SiteSettingsData => ({ ...sitandaoSettings })

async function liveSettings(): Promise<SiteSettingsData> {
  const cms = await getCMS()
  const row = await cms.findGlobal({ slug: 'site-settings', depth: 0, overrideAccess: false })
  const phone = row.phone || sitandaoSettings.phone
  return {
    companyName: row.companyName || sitandaoSettings.companyName,
    partnerName: row.partnerName || sitandaoSettings.partnerName,
    phone,
    salesPhone: row.salesPhone || sitandaoSettings.salesPhone,
    hotline: phone,
    fax: row.fax || '',
    email: row.email || '',
    address: row.address || sitandaoSettings.address,
    labAddress: row.labAddress || '',
    icp: row.icp || sitandaoSettings.icp,
    securityRegistration: row.securityRegistration || '',
  }
}

export async function getSettings(): Promise<SiteSettings> {
  'use cache'
  cacheLife({ stale: 30, revalidate: 30, expire: 300 })
  cacheTag('catalog')
  cacheTag('site-settings')
  return loadPublishedData({
    configured: configured(),
    usable,
    load: () => timed('settings', liveSettings),
    seeds: staticSettings,
    empty: staticSettings,
    onFailure: reportDatabaseFailure,
    fallback: true,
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
