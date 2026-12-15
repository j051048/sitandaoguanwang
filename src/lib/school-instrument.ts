import type { Product } from '@/payload-types'

export function schoolInstrument(product: Product) {
  const category = product.category as string
  return !product.deletedAt && category === 'rapid-testing' && product.availability !== 'discontinued'
    && product._status === 'published'
    && !!product.applications?.some(({ text }) => /学校.{0,12}食堂|校园食安|school (kitchen|cafeteria)/i.test(text))
}

/**
 * 判断产品是否属于“校园食安设备”聚合范围：
 * - 5 款校园专属硬件终端（category === 'smart-terminals'）
 * - AI 阳光智慧食堂监管平台（slug === 'school-food-safety-platform'）
 * - 明确标注适用于学校食堂的食品快检设备（schoolInstrument）
 */
export function isSchoolCategoryProduct(product: Product) {
  if (product.deletedAt || product.availability === 'discontinued' || product._status !== 'published') return false
  const category = product.category as string
  return category === 'smart-terminals'
    || product.slug === 'school-food-safety-platform'
    || Boolean(schoolInstrument(product))
}

export function matchesProductCategory(product: Product, categorySlug?: string) {
  if (!categorySlug) return true
  if (categorySlug === 'smart-terminals') return isSchoolCategoryProduct(product)
  return (product.category as string) === categorySlug
}

export function sortCategoryProducts<T extends Product>(items: T[], categorySlug?: string): T[] {
  if (categorySlug !== 'smart-terminals') return items
  const rank = (p: Product) =>
    (p.category as string) === 'smart-terminals' ? 0 : p.slug === 'school-food-safety-platform' ? 1 : 2
  return [...items].sort((a, b) => rank(a) - rank(b))
}

export function matchesSchoolGroup(p: Product, group: import('../data/school-solution-groups').SchoolSolutionGroup) {
  if (p._status !== 'published' || p.availability === 'discontinued' || p.deletedAt) return false
  return group.key === 'rapid-test' ? Boolean(schoolInstrument(p)) : group.productSlugs.includes(p.slug)
}
