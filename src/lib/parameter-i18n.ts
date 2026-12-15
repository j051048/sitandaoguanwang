import type { Locale } from '@/lib/i18n'
import type { ParameterRowLike } from '@/lib/english-merge'

export type LocalizedParameter = { label: string; value: string; translated: boolean }

/**
 * D04：参数名称/单位说明按语言取值，数值本身中英共用。
 * 英文缺译时回退中文原文，并把它标记为 translated=false，页面据此提示“部分参数暂用中文”。
 */
export function localizeParameters(rows: ParameterRowLike[] | null | undefined, locale: Locale, fallback?: Array<{ label: string; value: string }> | null): { rows: LocalizedParameter[]; missing: number } {
  const list = (rows ?? []).filter((row) => row && (row.label || row.value))
  const localized = list.map((row, index) => {
    if (locale !== 'en') return { label: String(row.label ?? ''), value: String(row.value ?? ''), translated: true }
    // 后台逐行填写的英文优先；旧内容没有逐行译文时沿用整页替换稿（同一位置）的英文
    const labelEn = String(row.labelEn ?? '').trim() || String(fallback?.[index]?.label ?? '').trim()
    const valueEn = String(row.valueEn ?? '').trim() || String(fallback?.[index]?.value ?? '').trim()
    const translated = Boolean(labelEn && valueEn)
    return {
      label: labelEn || String(row.label ?? ''),
      value: valueEn || String(row.value ?? ''),
      translated,
    }
  })
  return { rows: localized, missing: locale === 'en' ? localized.filter((row) => !row.translated).length : 0 }
}
