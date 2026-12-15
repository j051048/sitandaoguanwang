// A blank autosave is never an instruction to erase a translation.
export const clearTranslation = '__ZHZ_CONFIRMED_CLEAR_TRANSLATION__'
export function translationValue(value: unknown, previous: unknown) {
  return value === clearTranslation ? null : String(value ?? '').trim() ? value : previous || null
}

export type ParameterRowLike = {
  id?: string | number | null
  label?: string | null
  value?: string | null
  labelEn?: string | null
  valueEn?: string | null
}

/**
 * D04：参数表按稳定 id（CMS 数组行 id）对齐。
 * 空提交不能抹掉已有英文翻译；只有显式送入空白以外的值才会覆盖。
 * 返回值总是新数组，不修改入参。
 */
export function mergeParameterTranslations(incoming: ParameterRowLike[] | null | undefined, previous: ParameterRowLike[] | null | undefined): ParameterRowLike[] | null | undefined {
  if (!Array.isArray(incoming)) return incoming
  const before = new Map((previous ?? []).filter((row) => row?.id).map((row) => [String(row.id), row]))
  return incoming.map((row) => {
    const prev = row?.id ? before.get(String(row.id)) : undefined
    if (!prev && row.labelEn !== clearTranslation && row.valueEn !== clearTranslation) return row
    const next = { ...row }
    for (const key of ['labelEn', 'valueEn'] as const) {
      next[key] = translationValue(next[key], prev?.[key]) as string | null
    }
    return next
  })
}

export function parameterTranslationCoverage(rows: ParameterRowLike[] | null | undefined) {
  const total = rows?.length ?? 0
  const translated = (rows ?? []).filter((row) => String(row.labelEn ?? '').trim() && String(row.valueEn ?? '').trim()).length
  const missing = total - translated
  return { total, translated, missing, percent: total ? Math.round((translated / total) * 100) : 100 }
}
