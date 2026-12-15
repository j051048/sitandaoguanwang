/**
 * C02 证据脚本：对比“五集合全量文档”与“卡片字段投影”的返回体积和耗时。
 * 只读取已发布内容，不写库；默认连 .env.local 的本地库。
 */
import config from '@payload-config'
import { getPayload } from 'payload'

const COLLECTIONS = ['products', 'solutions', 'cases', 'articles', 'resources'] as const
const SELECT = {
  products: { title: true, slug: true, model: true, category: true, description: true, image: true, imagePath: true, featured: true, availability: true, applications: true, parameters: true, solutions: true, sortOrder: true },
  solutions: { title: true, slug: true, subtitle: true, description: true, icon: true, audience: true, painPoints: true, benefits: true, steps: true, image: true, imagePath: true, sortOrder: true },
  cases: { title: true, slug: true, kind: true, location: true, description: true, image: true, imagePath: true, solutions: true, sortOrder: true },
  articles: { title: true, slug: true, category: true, description: true, publishedDate: true, image: true, imagePath: true, sortOrder: true },
  resources: { title: true, slug: true, description: true, file: true, sortOrder: true },
} as const

const rounds = Number(process.env.MEASURE_ROUNDS || 3)

async function measure(find: () => Promise<{ docs: unknown[] }>, label: string) {
  const samples: number[] = []
  let bytes = 0
  let rows = 0
  for (let index = 0; index < rounds; index += 1) {
    const started = performance.now()
    const result = await find()
    samples.push(performance.now() - started)
    bytes = Buffer.byteLength(JSON.stringify(result.docs), 'utf8')
    rows = result.docs.length
  }
  samples.sort((a, b) => a - b)
  return { label, rows, bytes, medianMs: Math.round(samples[Math.floor(samples.length / 2)] * 10) / 10 }
}

async function main() {
  const payload = await getPayload({ config })
  const rows: Array<{ collection: string; full: Awaited<ReturnType<typeof measure>>; projection: Awaited<ReturnType<typeof measure>> }> = []
  for (const collection of COLLECTIONS) {
    const full = await measure(() => payload.find({ collection, pagination: false, depth: 1, sort: 'sortOrder', overrideAccess: false, where: { _status: { equals: 'published' } } }), 'full')
    const projection = await measure(() => payload.find({ collection, pagination: false, depth: 1, sort: 'sortOrder', overrideAccess: false, where: { _status: { equals: 'published' } }, select: SELECT[collection] }), 'projection')
    rows.push({ collection, full, projection })
  }
  const totals = rows.reduce((acc, row) => ({
    fullBytes: acc.fullBytes + row.full.bytes,
    projectionBytes: acc.projectionBytes + row.projection.bytes,
    fullMedianMs: acc.fullMedianMs + row.full.medianMs,
    projectionMedianMs: acc.projectionMedianMs + row.projection.medianMs,
  }), { fullBytes: 0, projectionBytes: 0, fullMedianMs: 0, projectionMedianMs: 0 })

  console.log(JSON.stringify({
    rounds,
    generatedAt: new Date().toISOString(),
    collections: rows.map(row => ({
      collection: row.collection,
      rows: row.full.rows,
      full: { bytes: row.full.bytes, medianMs: row.full.medianMs },
      projection: { bytes: row.projection.bytes, medianMs: row.projection.medianMs },
      savedBytes: row.full.bytes - row.projection.bytes,
      savedPercent: row.full.bytes ? Math.round((1 - row.projection.bytes / row.full.bytes) * 1000) / 10 : 0,
    })),
    total: {
      fullBytes: totals.fullBytes,
      projectionBytes: totals.projectionBytes,
      savedBytes: totals.fullBytes - totals.projectionBytes,
      savedPercent: totals.fullBytes ? Math.round((1 - totals.projectionBytes / totals.fullBytes) * 1000) / 10 : 0,
      fullMedianMs: Math.round(totals.fullMedianMs * 10) / 10,
      projectionMedianMs: Math.round(totals.projectionMedianMs * 10) / 10,
    },
  }, null, 2))
  process.exit(0)
}

main().catch((error) => {
  console.error('[catalog-measure] 测量失败', error instanceof Error ? error.message : error)
  process.exit(1)
})
