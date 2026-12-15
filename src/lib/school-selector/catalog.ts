import { getCatalog, getCMS } from '../catalog'
import { publicSnapshot, type Snapshot } from './rules'

// Used at review and again at submission. Never replace a failed live query with seeds.
export async function currentModels(): Promise<Snapshot> {
  try {
    if (!process.env.DATABASE_URL) return publicSnapshot((await getCatalog()).products)
    const cms = await getCMS()
    const { docs } = await cms.find({
      collection: 'products',
      depth: 0,
      pagination: false,
      overrideAccess: false,
      draft: false,
      where: { and: [{ _status: { equals: 'published' } }, { category: { equals: 'rapid-testing' } }] },
    })
    return publicSnapshot(docs)
  } catch {
    return publicSnapshot([], true)
  }
}
