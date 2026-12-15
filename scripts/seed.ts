import { getPayload } from 'payload'
import config from '../src/payload.config'
import productSeeds from '../src/data/products.json'
import { articleSeeds, caseSeeds, solutionSeeds } from '../src/data/editorial'

const payload = await getPayload({ config })
const existing = await payload.find({ collection: 'users', limit: 1, overrideAccess: true })
if (!existing.totalDocs) {
  if (!process.env.SEED_ADMIN_EMAIL || !process.env.SEED_ADMIN_PASSWORD || process.env.SEED_ADMIN_PASSWORD.length < 14) throw new Error('Set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD (14+ characters).')
  await payload.create({ collection: 'users', overrideAccess: true, data: { name: '网站管理员', email: process.env.SEED_ADMIN_EMAIL, password: process.env.SEED_ADMIN_PASSWORD, role: 'admin' } })
}
const solutions: Record<string, number> = {}
for (const [i, seed] of solutionSeeds.entries()) {
  const found = await payload.find({ collection: 'solutions', where: { slug: { equals: seed.slug } }, limit: 1 })
  const doc = found.docs[0] || await payload.create({ collection: 'solutions', context: { seed: true }, data: { ...seed, painPoints: seed.painPoints.map(text => ({ text })), benefits: seed.benefits.map(text => ({ text })), steps: seed.steps.map(text => ({ text })), sortOrder: i, _status: 'published', reviewStatus: 'approved', evidence: '依据原官网产品与业务范围重组的方案内容；不承诺未证实的项目成果。', sourceUrl: 'https://www.zhz-tech.com/h-col-104.html', imagePath: ['/images/inspection.webp', '/images/field.webp', '/images/agriculture.webp', '/images/hero.webp', '/images/efd-f1560.webp', '/images/platform.webp'][i % 6] } })
  solutions[seed.slug] = doc.id
}
for (const seed of productSeeds) {
  const found = await payload.find({ collection: 'products', where: { slug: { equals: seed.slug } }, limit: 1 })
  if (found.totalDocs) continue
  const { solutionSlugs, features, applications, ...rest } = seed
  await payload.create({
    collection: 'products',
    context: { seed: true },
    data: {
      ...rest,
      category: rest.category as 'rapid-testing',
      productKind: (rest.productKind as 'hardware' | 'software' | 'service' | null) ?? null,
      deployment: (rest as { deployment?: string | null }).deployment ?? null,
      availability: 'consult',
      solutions: solutionSlugs.map(s => solutions[s]),
      features: (features || []).map((f: any) => (typeof f === 'string' ? { text: f } : f)),
      applications: (applications || []).map((a: any) => (typeof a === 'string' ? { text: a } : a)),
      reviewStatus: 'approved',
      _status: 'published'
    }
  })
}

for (const [i, seed] of caseSeeds.entries()) {
  if ((await payload.find({ collection: 'cases', where: { slug: { equals: seed.slug } }, limit: 1 })).totalDocs) continue
  const { solutions: sSlugs, ...rest } = seed
  await payload.create({ collection: 'cases', context: { seed: true }, data: { ...rest, solutions: (sSlugs || []).map((s: string) => solutions[s]).filter(Boolean), imagePath: seed.imagePath || ['/images/agriculture.webp', '/images/platform.webp', '/images/building.webp', '/images/field.webp', '/images/inspection.webp', '/images/hero.webp'][i % 6] || '/images/agriculture.webp', sourceUrl: 'https://www.zhz-tech.com/h-col-101.html', evidence: '原官网公司介绍与成功案例；以公开材料为准。', authorization: '官方公开实践案例', reviewStatus: 'approved', _status: 'published' } })
}
for (const [i, seed] of articleSeeds.entries()) {
  if ((await payload.find({ collection: 'articles', where: { slug: { equals: seed.slug } }, limit: 1 })).totalDocs) continue
  const { solutions: sSlugs, ...rest } = seed
  await payload.create({ collection: 'articles', context: { seed: true }, data: { ...rest, solutions: (sSlugs || []).map((s: string) => solutions[s]).filter(Boolean), category: (rest.category || 'technology') as 'technology', imagePath: ['/images/field.webp', '/images/platform.webp', '/images/inspection.webp', '/images/efd-f1560.webp', '/images/building.webp', '/images/hero.webp', '/images/agriculture.webp'][i % 7], publishedDate: '2026-09-16T00:00:00.000Z', sortOrder: i, evidence: '官网重构原创与原站整理；上线前须由公司业务负责人复核。', reviewStatus: 'approved', _status: 'published' } })
}
console.log('Seed complete. Existing records were preserved.')
await payload.destroy()
process.exit(0)
