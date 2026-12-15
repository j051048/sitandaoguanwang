export const MAX_COMPARISON_PRODUCTS = 3
export type ComparisonProduct = {
  id: number
  slug: string
  title: string
  model: string | null
  kind: 'hardware' | 'software' | 'service'
  displayModel: string
  software: boolean
  category: string
  categoryLabel: string
  description: string
  image: string
  searchText: string
  principle?: string | null
  parameters?: { label: string; value: string }[] | null
  forSchool?: boolean
}

export function comparisonSelection(slugs: string[], products: Pick<ComparisonProduct, 'slug'>[]) {
  return [...new Set(slugs)].filter(slug => products.some(product => product.slug === slug)).slice(0, MAX_COMPARISON_PRODUCTS)
}

export function comparisonParameterRows(products: ComparisonProduct[], missing: string) {
  const labels = [...new Set(products.flatMap(product => product.parameters?.map(parameter => parameter.label.trim()) || []))]
  return labels.map(label => ({
    label,
    values: products.map(product => product.parameters?.filter(parameter => parameter.label.trim() === label).map(parameter => parameter.value).join('\n') || missing),
  }))
}

export function rowHasDifference(values: string[]) {
  return new Set(values.map(value => value.trim().replace(/\s+/g, ' '))).size > 1
}
