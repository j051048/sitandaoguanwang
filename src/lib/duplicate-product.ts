/**
 * 复制产品时应当重置的编辑流程字段：新副本永远是草稿，不带发布状态、
 * 审核结论、指纹、定时发布信息与失败计数，避免把上一版的审核结果带过去。
 */
export const DUPLICATE_PRODUCT_RESET = {
  _status: 'draft',
  reviewStatus: 'draft',
  reviewNote: '复制自现有产品，请重新确认型号、参数与配图后再提交审核。',
  reviewedBy: null,
  reviewedAt: null,
  submittedAt: null,
  reviewFingerprint: null,
  publishAt: null,
  publishAttempts: 0,
  lastPublishError: null,
} as const

const DROPPED_KEYS = ['id', 'createdAt', 'updatedAt', 'slug', 'title', '_status', 'reviewStatus', 'reviewNote', 'reviewedBy', 'reviewedAt', 'submittedAt', 'reviewFingerprint', 'publishAt', 'publishAttempts', 'lastPublishError', 'lastEditedBy', 'versions']

/**
 * 数组行（features / parameters / sections 等）带自己的行 id，直接复用会与
 * 原产品的行主键冲突，复制的数据必须去掉每一层的行 id；关系字段（如 image）
 * 在 depth=0 时是数字，不受影响。
 */
export function withoutArrayRowIds(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map((item) => {
      if (item && typeof item === 'object' && !Array.isArray(item) && !(item instanceof Date)) {
        const row = item as Record<string, unknown>
        const next: Record<string, unknown> = {}
        for (const [key, entry] of Object.entries(row)) {
          if (key === 'id') continue
          next[key] = withoutArrayRowIds(entry)
        }
        return next
      }
      return withoutArrayRowIds(item)
    })
  }
  if (value && typeof value === 'object' && !(value instanceof Date)) {
    const record = value as Record<string, unknown>
    const next: Record<string, unknown> = {}
    for (const [key, entry] of Object.entries(record)) next[key] = withoutArrayRowIds(entry)
    return next
  }
  return value
}

/** 复制内容字段 + 新的标题/网址，保留内容和配图，型号及依据需按新品重新填写。 */
export function duplicateProductData<T extends { title?: unknown }>(source: T, slug: string): Record<string, unknown> & { title: string; slug: string } {
  const copy = withoutArrayRowIds(source) as Record<string, unknown>
  for (const key of DROPPED_KEYS) delete copy[key]
  return {
    ...copy,
    title: `${String(source.title ?? '')}（副本）`,
    slug,
    model: '',
    evidence: '',
    sourceUrl: '',
    ...DUPLICATE_PRODUCT_RESET,
  }
}

/** 依次给出候选网址，供调用方在数据库里探测未占用的那一个。 */
export function duplicateSlugCandidate(slug: string, attempt: number) {
  return attempt <= 1 ? `${slug}-copy` : `${slug}-copy-${attempt}`
}
