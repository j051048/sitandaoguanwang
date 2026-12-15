/** Search only public copy; retain both original terms and the existing translation. */
const fields = ['title', 'slug', 'model', 'description', 'subtitle', 'audience', 'principle', 'sections', 'parameters', 'features', 'applications', 'painPoints', 'benefits', 'text', 'heading', 'label', 'value']
const aliases = [
  ['food', '食品', '食安'],
  ['agriculture', 'agricultural', '农业', '农资', '农产品'],
  ['water', '水质', '水分'],
  ['digital', '数字', '信息化'],
]

function publicText(value: unknown): string {
  if (typeof value === 'string') return value
  if (Array.isArray(value)) return value.map(publicText).join(' ')
  if (value && typeof value === 'object') return fields.map(key => publicText((value as Record<string, unknown>)[key])).join(' ')
  return ''
}

export function bilingualSearchText(...documents: unknown[]) {
  const text = documents.map(publicText).join(' ').normalize('NFKC').toLocaleLowerCase()
  return `${text} ${aliases.filter(group => group.some(word => text.includes(word))).flat().join(' ')}`
}

export function matchesSearch(text: string, term: string) {
  return term.normalize('NFKC').toLocaleLowerCase().trim().split(/\s+/).every(word => text.includes(word))
}

/** Warn only when displayed public copy still contains untranslated Chinese. */
export function hasChineseCopy(...copy: unknown[]) {
  return /[\u3400-\u9fff]/u.test(copy.map(publicText).join(' '))
}
