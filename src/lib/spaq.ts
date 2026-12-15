import categoriesJson from '@/data/spaq/categories.json'
import productsJson from '@/data/spaq/products.json'
import solutionsJson from '@/data/spaq/solutions.json'
import casesJson from '@/data/spaq/cases.json'
import newsJson from '@/data/spaq/news.json'
import homeJson from '@/data/spaq/home.json'

export interface SpaqBanner {
  desktop: string
  mobile: string
  href: string
  alt: string
}

export interface SpaqImage {
  src: string
  thumb: string
}

export interface SpaqProductCategory {
  slug: string
  label: string
  ids: string[]
  subcategories: {
    lcid: number
    label: string
    ids: string[]
  }[]
}

export interface SpaqProduct {
  id: string
  title: string
  category: string
  categoryLabel: string
  subcategory: string | null
  summary: string
  cover: string
  coverThumb: string
  introHtml: string
  contentHtml: string
  gallery: SpaqImage[]
  sourceUrl: string
}

export interface SpaqSolution {
  id: string
  title: string
  group: string
  groupSlug: string
  summary: string
  cover: string
  coverThumb: string
  contentHtml: string
  gallery: SpaqImage[]
  sourceUrl: string
}

export interface SpaqCase {
  id: string
  title: string
  group: string
  groupSlug: string
  date: string
  summary: string
  cover: string
  coverThumb: string
  contentHtml: string
  gallery: SpaqImage[]
  sourceUrl: string
}

export interface SpaqNews {
  id: string
  title: string
  date: string
  summary: string
  cover: string
  coverThumb: string
  contentHtml: string
  sourceUrl: string
}

export interface SpaqGroup {
  slug: string
  label: string
}

export const spaqHomeBanners: SpaqBanner[] = (homeJson as { banners: SpaqBanner[] }).banners

export const spaqCategories: SpaqProductCategory[] = categoriesJson as SpaqProductCategory[]
export const spaqProducts: SpaqProduct[] = productsJson as SpaqProduct[]
export const spaqSolutions: SpaqSolution[] = solutionsJson as SpaqSolution[]
export const spaqCases: SpaqCase[] = casesJson as SpaqCase[]
export const spaqNews: SpaqNews[] = [...(newsJson as SpaqNews[])].sort((a, b) => b.date.localeCompare(a.date))

export const spaqCategoryBySlug = new Map(spaqCategories.map(category => [category.slug, category]))
export const spaqProductById = new Map(spaqProducts.map(product => [product.id, product]))
export const spaqSolutionById = new Map(spaqSolutions.map(solution => [solution.id, solution]))
export const spaqCaseById = new Map(spaqCases.map(item => [item.id, item]))
export const spaqNewsById = new Map(spaqNews.map(item => [item.id, item]))

const solutionGroupOrder = ['ocean', 'aquaculture', 'surface-water', 'groundwater', 'catering', 'food-safety']
const caseGroupOrder = ['ocean', 'aquaculture', 'water', 'catering', 'food-safety']

export const spaqSolutionGroups: SpaqGroup[] = solutionGroupOrder.map(slug => ({
  slug,
  label: spaqSolutions.find(item => item.groupSlug === slug)?.group ?? slug,
}))

export const spaqCaseGroups: SpaqGroup[] = caseGroupOrder.map(slug => ({
  slug,
  label: spaqCases.find(item => item.groupSlug === slug)?.group ?? slug,
}))

export const spaqGroupedSolutions = spaqSolutionGroups.map(group => ({
  ...group,
  items: spaqSolutions.filter(item => item.groupSlug === group.slug),
}))

export function spaqCategoryProducts(slug: string): SpaqProduct[] {
  const category = spaqCategoryBySlug.get(slug)
  if (!category) return []
  const byId = new Map(spaqProducts.map(product => [product.id, product]))
  return category.ids.flatMap(id => byId.get(id) ?? [])
}

export function spaqRelatedProducts(product: SpaqProduct, limit = 3): SpaqProduct[] {
  return spaqProducts
    .filter(item => item.category === product.category && item.id !== product.id)
    .slice(0, limit)
}

export function spaqProductsBySubcategory(products: SpaqProduct[], lcid: number | null): SpaqProduct[] {
  if (lcid === null) return products
  const category = spaqCategories.find(item => item.slug === 'food-safety')
  const subcategory = category?.subcategories.find(item => item.lcid === lcid)
  if (!subcategory) return products
  const ids = new Set(subcategory.ids)
  return products.filter(product => ids.has(product.id))
}
