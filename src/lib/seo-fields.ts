import type { Locale } from '@/lib/i18n'

type SeoDoc = { seoTitle?: string | null; seoDescription?: string | null; seoTitleEn?: string | null; seoDescriptionEn?: string | null }

/**
 * D04：搜索标题/描述优先用后台填写的字段，英文页先取英文、没有再回退中文；
 * 留空时调用方继续用页面标题与简介，不会产生空 metadata。
 */
export function seoOf(doc: SeoDoc | null | undefined, locale: Locale): { title?: string; description?: string } {
  if (!doc) return {}
  const pick = (value?: string | null) => (typeof value === 'string' && value.trim() ? value.trim() : undefined)
  const title = locale === 'en' ? pick(doc.seoTitleEn) ?? pick(doc.seoTitle) : pick(doc.seoTitle)
  const description = locale === 'en' ? pick(doc.seoDescriptionEn) ?? pick(doc.seoDescription) : pick(doc.seoDescription)
  return { ...(title ? { title } : {}), ...(description ? { description } : {}) }
}

export function missingTranslationNote(locale: Locale, missing: number) {
  if (locale !== 'en' || missing <= 0) return null
  return `${missing} 项参数暂未提供英文，页面按中文原文显示。`
}
