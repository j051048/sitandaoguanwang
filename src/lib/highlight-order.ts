type HighlightLike = { title?: string | null; description?: string | null; customHref?: string | null }
type HrefOf = (item: never) => string

/**
 * D03：首页轮播优先展示校园食安内容，其余行业保持后台排序。
 * 排序只发生在读取阶段，不修改后台数据。
 */
export function schoolFirst<T extends HighlightLike>(items: T[], href: (item: T) => string): T[] {
  const score = (item: T) => {
    const text = [item.title, item.description, item.customHref, href(item)].filter(Boolean).join(' ')
    return /school|校园|学校|canteen|食堂/i.test(text) ? 0 : 1
  }
  return [...items].sort((a, b) => score(a) - score(b))
}
