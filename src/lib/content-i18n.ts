import type { Locale } from './i18n'
import type { ParameterRowLike } from './english-merge'
import { localizeParameters } from './parameter-i18n'

/**
 * 英文内容只取 CMS 中编辑录入的 english* 字段；未录入时保留中文原文，
 * 不在代码里维护旧站 slug 翻译表。
 */
function withEnglishDraft<T extends { slug?: string | null }>(doc: T): T {
  const merged: Record<string, unknown> = { ...doc }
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
  return withEnglishDraft(merged as T)
}

export function localizeSolution<T extends { slug?: string | null }>(doc: T, locale: Locale): T {
  if (locale === 'zh' || !doc.slug) return doc
  return withEnglishDraft(doc)
}

export function localizeCase<T extends { slug?: string | null }>(doc: T, locale: Locale): T {
  if (locale === 'zh' || !doc.slug) return doc
  return withEnglishDraft(doc)
}

export function localizeArticle<T extends { slug?: string | null }>(doc: T, locale: Locale): T {
  if (locale === 'zh' || !doc.slug) return doc
  return withEnglishDraft(doc)
}
