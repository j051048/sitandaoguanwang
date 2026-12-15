import categoriesJson from '@/data/spaq/categories.json'
import type { Article, Case, HomeHighlight, Product, Resource, Solution } from '@/payload-types'
import { cardImageURL, safeImageOf, safeProductImageOf } from './content-image'
import { mediaURL } from './media-url'
import {
  sitandaoCaseGroups,
  sitandaoCategories,
  sitandaoSolutionGroups,
  type SitandaoArticle,
  type SitandaoCase,
  type SitandaoImage,
  type SitandaoProduct,
  type SitandaoSolution,
} from './sitandao'

const origin = () => process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3399'

const categoryLabel = new Map(sitandaoCategories.map(category => [category.slug, category.name]))
const solutionGroupLabel = new Map(sitandaoSolutionGroups.map(group => [group.slug, group.title]))
const caseGroupLabel = new Map(sitandaoCaseGroups.map(group => [group.slug, group.title]))

const subcategoryLcid = new Map<string, number>()
for (const category of categoriesJson as { subcategories: { lcid: number; label: string }[] }[]) {
  for (const subcategory of category.subcategories) subcategoryLcid.set(subcategory.label, subcategory.lcid)
}

function toImageList(
  entries: { image?: unknown; imagePath?: string | null; label?: string | null }[] | null | undefined,
): SitandaoImage[] {
  return (entries || []).flatMap(entry => {
    const src = safeImageOf(entry, origin(), '')
    return src ? [{ src, label: entry.label || undefined }] : []
  })
}

export function mapProduct(doc: Product): SitandaoProduct {
  const siteOrigin = origin()
  const category = String(doc.category)
  const cover = safeProductImageOf(doc, siteOrigin) || '/spaq/brand/hero-buoy.webp'
  const subcategory = doc.subcategory
    ? { lcid: subcategoryLcid.get(doc.subcategory) || 0, label: doc.subcategory }
    : null
  return {
    ...doc,
    category,
    categoryLabel: categoryLabel.get(category) || category,
    categoryName: categoryLabel.get(category) || category,
    productId: doc.slug,
    subcategory,
    summary: doc.description,
    cover,
    coverThumb: cardImageURL(doc.image, siteOrigin) || cover,
    introHtml: doc.introHtml || '',
    contentHtml: doc.contentHtml || '',
    gallery: toImageList(doc.gallery),
    sourceUrl: doc.sourceUrl || '',
    price: doc.price || undefined,
  } as SitandaoProduct
}

export function mapSolution(doc: Solution): SitandaoSolution {
  const siteOrigin = origin()
  const cover = safeImageOf(doc, siteOrigin, '/spaq/brand/hero-buoy.webp')
  return {
    ...doc,
    group: solutionGroupLabel.get(doc.groupSlug) || doc.groupSlug,
    groupSlug: doc.groupSlug,
    cover,
    coverThumb: cardImageURL(doc.image, siteOrigin) || cover,
    contentHtml: doc.contentHtml || '',
    gallery: toImageList(doc.gallery),
    sourceUrl: doc.sourceUrl || '',
    itemId: doc.slug,
  } as SitandaoSolution
}

export function mapCase(doc: Case): SitandaoCase {
  const siteOrigin = origin()
  const cover = safeImageOf(doc, siteOrigin, '/spaq/brand/hero-buoy.webp')
  const gallery = toImageList(doc.gallery as { image?: unknown; imagePath?: string | null; label?: string | null }[])
  return {
    ...doc,
    group: caseGroupLabel.get(doc.groupSlug) || doc.groupSlug,
    groupSlug: doc.groupSlug,
    date: doc.date || doc.updatedAt.slice(0, 10),
    cover,
    coverThumb: cardImageURL(doc.image, siteOrigin) || cover,
    contentHtml: doc.contentHtml || '',
    contentGallery: gallery,
    gallery: gallery.map(image => ({ imagePath: image.src, caption: image.label || '' })),
    sourceUrl: doc.sourceUrl || '',
    itemId: doc.slug,
  } as SitandaoCase
}

export function mapArticle(doc: Article): SitandaoArticle {
  const siteOrigin = origin()
  const cover = safeImageOf(doc, siteOrigin, '/spaq/brand/hero-buoy.webp')
  return {
    ...doc,
    date: doc.publishedDate.slice(0, 10),
    cover,
    coverThumb: cardImageURL(doc.image, siteOrigin) || cover,
    contentHtml: doc.contentHtml || '',
    sourceUrl: doc.sourceUrl || '',
    itemId: doc.slug,
  } as SitandaoArticle
}

export function resourceFileURL(doc: Pick<Resource, 'file' | 'fileUrl'>): string {
  if (doc.fileUrl) return doc.fileUrl
  return mediaURL(doc.file) || ''
}

export function mapHomeHighlight(doc: HomeHighlight): HomeHighlight {
  return doc
}
