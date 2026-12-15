import productSeeds from '@/data/products.json'
import type { Product, Solution } from '@/payload-types'

const seedBySlug = new Map(productSeeds.map(seed => [seed.slug, seed]))

const BUILTIN_SCHOOL_SLUGS = [
  'school-morning-check',
  'school-sample-station',
  'school-sample-cabinet',
  'school-sample-workstation',
  'school-edge-box',
  'school-food-safety-platform',
] as const

const builtinSchoolSlugSet = new Set<string>(BUILTIN_SCHOOL_SLUGS)

/**
 * 识别历史导入种子中残留的招投标定量控标特征（芯片型号、精度误差、具体波长/量程/通道数/尺寸重量续航等）。
 * 若线上或本地既有数据库尚未重跑种子同步，前台公开读取时自动平滑升级为脱敏后的选型概览版本，
 * 同时完整保留后台上传的新封面图、上下架状态与关联关系；内勤后续编辑的定性内容不受影响。
 */
const LEGACY_TENDER_SPEC_RE =
  /TCD1208|盖革计数器|[±]\s*\d|CV\s*[≤<]|(?:\d+)\s*(?:nm|ppm|ppb|μSv|bit)\b|[≥≤＞＜]\s*\d+\s*(?:个)?(?:独立)?(?:检测)?(?:通道|寸|kg|小时|分钟|秒)|(?:6|12|24)\s*通道|(?:16)\s*档变速|(?:18)\s*位卡式炉|多达\s*100\s*个样品|4\s*个扩展串行接口|超过\s*(?:50|100|200|2000)\s*(?:多项|种)|最快响应时间达\s*1\s*秒|数百种挥发性|13\s*个类别，86\s*种/i

function hasLegacyTenderSpecs(doc: Partial<Product>): boolean {
  if (doc.sections?.some(s => s?.heading?.trim() === '主要技术参数')) return true
  const blob = [
    doc.description,
    ...(doc.parameters || []).flatMap(p => [p?.label, p?.value]),
    ...(doc.sections || []).flatMap(s => [s?.heading, s?.text]),
    ...(doc.features || []).map(f => (typeof f === 'string' ? f : f?.text)),
  ]
    .filter(Boolean)
    .join('\n')
  return LEGACY_TENDER_SPEC_RE.test(blob)
}

export function sanitizePublicProduct<T extends { slug?: string | null }>(doc: T): T {
  if (!doc?.slug) return doc
  const seed = seedBySlug.get(doc.slug)
  if (!seed || !hasLegacyTenderSpecs(doc as Partial<Product>)) return doc

  const next: Record<string, unknown> = { ...doc }
  if ('description' in doc && doc.description) next.description = seed.description
  if ('parameters' in doc && Array.isArray(doc.parameters)) next.parameters = seed.parameters
  if ('sections' in doc && Array.isArray(doc.sections)) next.sections = seed.sections
  if ('features' in doc && Array.isArray(doc.features)) {
    next.features = (seed.features || []).map((f: string | { text: string }) =>
      typeof f === 'string' ? { text: f } : f,
    )
  }
  return next as T
}

export function isBuiltinSchoolProductSlug(slug: string): boolean {
  return builtinSchoolSlugSet.has(slug)
}

export function buildBuiltinSchoolProduct(
  slug: string,
  solutions: Pick<Solution, 'id' | 'slug'>[] = [],
  indexOffset = 0,
): Product | null {
  if (!builtinSchoolSlugSet.has(slug)) return null
  const seed = seedBySlug.get(slug)
  if (!seed) return null
  const solutionBySlug = new Map(solutions.map(s => [s.slug, s]))
  const idx = BUILTIN_SCHOOL_SLUGS.indexOf(slug as (typeof BUILTIN_SCHOOL_SLUGS)[number])
  const linkedSolutions = (seed.solutionSlugs || [])
    .map(sSlug => solutionBySlug.get(sSlug))
    .filter((s): s is Pick<Solution, 'id' | 'slug'> => Boolean(s))
  const typedSeed = seed as typeof seed & {
    productKind?: Product['productKind']
    deployment?: string
  }

  return {
    id: -(1001 + (idx >= 0 ? idx : indexOffset)),
    title: seed.title,
    slug: seed.slug,
    model: seed.model,
    category: seed.category as Product['category'],
    productKind: typedSeed.productKind ?? null,
    deployment: typedSeed.deployment ?? null,
    description: seed.description,
    imagePath: seed.imagePath,
    sourceUrl: seed.sourceUrl,
    evidence: seed.evidence,
    parameters: seed.parameters,
    features: (seed.features || []).map((f: string | { text: string }) =>
      typeof f === 'string' ? { text: f } : f,
    ),
    applications: (seed.applications || []).map((text: string) => ({ text })),
    sections: seed.sections,
    sortOrder: seed.sortOrder,
    featured: seed.featured,
    availability: (seed.availability || 'consult') as Product['availability'],
    solutions: linkedSolutions as unknown as Product['solutions'],
    _status: 'published',
    reviewStatus: 'approved',
    createdAt: '2026-09-16T00:00:00.000Z',
    updatedAt: '2026-09-16T00:00:00.000Z',
  }
}

/**
 * 若线上或本地既有数据库含有早期导入的 35 款产品，但尚未补录新增的 6 款校园食安标准单品，
 * 在非空已发布产品列表基础上自动平滑补齐；若产品集合被清空或数据库离线（dbProducts 为空），严格保持为空。
 */
export function mergeBuiltinSchoolProducts(
  dbProducts: Product[],
  dbSolutions: Pick<Solution, 'id' | 'slug'>[] = [],
): Product[] {
  if (!dbProducts.length) return dbProducts
  const existingSlugs = new Set(dbProducts.map(p => p.slug))
  const extras: Product[] = []
  for (let i = 0; i < BUILTIN_SCHOOL_SLUGS.length; i++) {
    const slug = BUILTIN_SCHOOL_SLUGS[i]
    if (existingSlugs.has(slug)) continue
    const built = buildBuiltinSchoolProduct(slug, dbSolutions, i)
    if (built) extras.push(built)
  }
  return extras.length ? [...dbProducts, ...extras] : dbProducts
}
