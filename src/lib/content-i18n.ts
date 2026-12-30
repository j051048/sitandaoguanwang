import type { Locale } from './i18n'
import type { ParameterRowLike } from './english-merge'
import { localizeParameters } from './parameter-i18n'
import { categories } from './constants'
import englishContent from './english-content.json'
import { enText, englishGroupLabel } from './english-ui'

type EnglishCollection = 'products' | 'solutions' | 'cases' | 'articles'
type EnglishEntry = { plain?: Record<string, string>; html?: Record<string, string> }
const catalogCopy = englishContent as unknown as Record<EnglishCollection, Record<string, EnglishEntry>>

/**
 * English pages use the reviewed translation bundle for the published catalogue,
 * while CMS-entered english* fields still take precedence when editors provide them.
 */
function withEnglishDraft<T extends { slug?: string | null }>(doc: T, collection: EnglishCollection): T {
  const merged: Record<string, unknown> = { ...doc }
  const slug = doc.slug ? String(doc.slug) : ''
  const entry = slug ? catalogCopy[collection]?.[slug] : undefined
  if (entry) {
    for (const [field, value] of Object.entries(entry.plain || {})) {
      if (value) merged[field] = value
    }
    for (const [field, value] of Object.entries(entry.html || {})) {
      if (value) merged[field] = value
    }
  }

  if (typeof merged.category === 'string') {
    const category = categories.find(item => item.slug === merged.category)
    if (category) {
      merged.categoryLabel = category.nameEn
      merged.categoryName = category.nameEn
    }
  }
  if (typeof merged.categoryLabel === 'string') merged.categoryLabel = enText(merged.categoryLabel)
  if (typeof merged.categoryName === 'string') merged.categoryName = enText(merged.categoryName)
  if (merged.subcategory && typeof merged.subcategory === 'object') {
    const subcategory = merged.subcategory as { label?: string }
    if (subcategory.label) merged.subcategory = { ...subcategory, label: enText(subcategory.label) }
  }
  if (typeof merged.group === 'string' && typeof merged.groupSlug === 'string') {
    merged.group = englishGroupLabel(merged.groupSlug, merged.group)
  }

  const title = String(merged.englishTitle || '').trim()
  const description = String(merged.englishDescription || '').trim()
  const body = String(merged.englishBody || '').trim()
  if (title) merged.title = title
  if (description) merged.description = description
  if (body) {
    merged.sections = body.split(/\r?\n\s*\r?\n/).filter(Boolean).map(block => {
      const [header, ...lines] = block.split(/\r?\n/)
      return header.startsWith('## ') && lines.length
        ? { heading: header.slice(3).trim(), text: lines.join('\n') } : { text: block }
    })
  }
  return merged as T
}

export function localizeProduct<T extends { slug?: string | null }>(doc: T, locale: Locale): T {
  if (locale === 'zh' || !doc.slug) return doc
  const merged: Record<string, unknown> = { ...doc }
  if ((doc as { model?: string }).model === '软件平台') merged.model = 'Software platform'
  if ((doc as { model?: string }).model === '校园食安终端 · 按校配置') merged.model = 'Campus terminal · configured per site'
  const rows = (merged.parameters as ParameterRowLike[] | undefined) ?? []
  const localized = localizeParameters(rows, 'en')
  if (localized.rows.length) {
    merged.parameters = localized.rows.map((row) => ({ label: row.label, value: row.value }))
    merged.parametersMissing = localized.missing
  }
  return withEnglishDraft(merged as T, 'products')
}

export function localizeSolution<T extends { slug?: string | null }>(doc: T, locale: Locale): T {
  if (locale === 'zh' || !doc.slug) return doc
  return withEnglishDraft(doc, 'solutions')
}

export function localizeCase<T extends { slug?: string | null }>(doc: T, locale: Locale): T {
  if (locale === 'zh' || !doc.slug) return doc
  return withEnglishDraft(doc, 'cases')
}

export function localizeArticle<T extends { slug?: string | null }>(doc: T, locale: Locale): T {
  if (locale === 'zh' || !doc.slug) return doc
  return withEnglishDraft(doc, 'articles')
}
