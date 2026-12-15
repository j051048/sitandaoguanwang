import type { Locale } from './i18n'
import parameterSource from '@/data/content-en/parameter-source.json'
import type { ParameterRowLike } from './english-merge'
import { localizeParameters } from './parameter-i18n'
import { articleTitleEn, caseTitleEn, productTitleEn, solutionTitleEn } from '@/data/content-en/titles'
import { productEn } from '@/data/content-en/products'
import { solutionEn } from '@/data/content-en/solutions'
import { articleEn } from '@/data/content-en/articles'
import { caseEn } from '@/data/content-en/cases'

/**
 * 内容英文化：按 slug 覆盖标题（后续批次继续补充正文/参数）。
 * 未提供英文的资料保持原文，便于分批推进且不会出现空白页。
 */
function override<T extends { slug?: string | null }>(doc: T, title: string | undefined): T {
  return title ? ({ ...doc, title } as T) : doc
}

function withEnglishDraft(merged: Record<string, unknown>) {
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
  return merged
}

export function localizeProduct<T extends { slug?: string | null }>(doc: T, locale: Locale): T {
  if (locale === 'zh' || !doc.slug) return doc
  const merged: Record<string, unknown> = { ...doc }
  const title = productTitleEn[doc.slug]
  if (title) merged.title = title
  if ((doc as { model?: string }).model === '软件平台') merged.model = 'Software platform'
  if ((doc as { model?: string }).model === '校园食安终端 · 按校配置') merged.model = 'Campus terminal · configured per site'
  const en = productEn[doc.slug]
  if (en) {
    if (en.description) merged.description = en.description
    if (en.sections?.length) merged.sections = en.sections
  }
  {
    // Legacy English copy belongs to the original label/value pair, never a live row position.
    const rows = (merged.parameters as ParameterRowLike[] | undefined) ?? []
    const source = (parameterSource as Record<string, string[][]>)[doc.slug] ?? []
    const fallback = rows.filter(r => r && (r.label || r.value)).map(row => {
      const index = source.findIndex(([label, value]) => label === row.label && value === row.value)
      return en?.parameters?.[index] ?? { label: '', value: '' }
    })
    const localized = localizeParameters(rows, 'en', fallback)
    if (localized.rows.length) {
      merged.parameters = localized.rows.map((row) => ({ label: row.label, value: row.value }))
      merged.parametersMissing = localized.missing
    }
  }
  return withEnglishDraft(merged) as T
}

export function localizeSolution<T extends { slug?: string | null }>(doc: T, locale: Locale): T {
  if (locale === 'zh' || !doc.slug) return doc
  const merged: Record<string, unknown> = { ...doc }
  const title = solutionTitleEn[doc.slug]
  if (title) merged.title = title
  const en = solutionEn[doc.slug]
  if (en) {
    if (en.subtitle) merged.subtitle = en.subtitle
    if (en.description) merged.description = en.description
    if (en.audience) merged.audience = en.audience
    if (en.painPoints?.length) merged.painPoints = en.painPoints.map(text => ({ text }))
    if (en.benefits?.length) merged.benefits = en.benefits.map(text => ({ text }))
    if (en.steps?.length) merged.steps = en.steps.map(text => ({ text }))
    if (en.sections?.length) merged.sections = en.sections
  }
  return withEnglishDraft(merged) as T
}

export function localizeCase<T extends { slug?: string | null }>(doc: T, locale: Locale): T {
  if (locale === 'zh' || !doc.slug) return doc
  const merged: Record<string, unknown> = { ...doc }
  const title = caseTitleEn[doc.slug]
  if (title) merged.title = title
  const en = caseEn[doc.slug]
  if (en) {
    if (en.description) merged.description = en.description
    if (en.location) merged.location = en.location
    if (en.sections?.length) merged.sections = en.sections
    if (en.gallery?.length) {
      const current = (doc as { gallery?: { imagePath?: string | null }[] }).gallery || []
      merged.gallery = current.map((item, i) => ({ ...item, caption: en.gallery?.[i] ?? item.imagePath }))
    }
  }
  return withEnglishDraft(merged) as T
}

export function localizeArticle<T extends { slug?: string | null }>(doc: T, locale: Locale): T {
  if (locale === 'zh' || !doc.slug) return doc
  const merged: Record<string, unknown> = { ...doc }
  const title = articleTitleEn[doc.slug]
  if (title) merged.title = title
  const en = articleEn[doc.slug]
  if (en) {
    if (en.description) merged.description = en.description
    if (en.sections?.length) merged.sections = en.sections
  }
  return withEnglishDraft(merged) as T
}
