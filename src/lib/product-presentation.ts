type ProductText = { title: string; model?: string | null; slug: string; description: string }
export const flagshipProductSlug = '422'

/** Flagship product 422 stays first; remaining products follow featured/sort order. */
export function recommendedProductOrder<T extends { slug?: string | null; featured?: boolean | null; sortOrder?: number | null }>(a: T, b: T) {
  return Number(b.slug === flagshipProductSlug) - Number(a.slug === flagshipProductSlug)
    || Number(Boolean(b.featured)) - Number(Boolean(a.featured))
    || (a.sortOrder ?? 0) - (b.sortOrder ?? 0)
}

export function productName(product: ProductText) {
  const model = product.model?.trim()
  return model && product.title.startsWith(model) ? product.title.slice(model.length).trim() || product.title : product.title
}
export function productPurpose(product: ProductText) {
  if (/^\d+$/.test(product.slug)) return product.description
  return product.description.split(/[。！？]/)[0].slice(0, 30) + '。'
}
