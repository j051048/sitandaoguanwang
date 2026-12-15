export const CONTENT_COLLECTIONS = [
  { slug: 'solutions', label: '解决方案' },
  { slug: 'products', label: '产品管理' },
  { slug: 'cases', label: '应用案例' },
  { slug: 'articles', label: '新闻动态' },
] as const

export const COLLECTION_DISPLAY_LABELS: Record<string, string> = {
  articles: '新闻动态',
  products: '产品管理',
  solutions: '解决方案',
  cases: '应用案例',
  resources: '资料下载',
  media: '图片与文件',
  inquiries: '客户咨询',
  leads: '客户跟进单',
  knowledge: '公司资料库',
  'seo-audits': '网站体检记录',
  'audit-logs': '操作记录',
  users: '后台账号',
  'site-settings': '公司联系方式',
}

export type ContentCollectionSlug = (typeof CONTENT_COLLECTIONS)[number]['slug']

export const ROLE_LABELS: Record<string, string> = {
  admin: '管理员',
  reviewer: '审核员',
  editor: '编辑',
}

export const REVIEW_STATUS_META: Record<string, { label: string; tone: 'neutral' | 'warning' | 'success' }> = {
  draft: { label: '待整理', tone: 'neutral' },
  pending: { label: '待审核', tone: 'warning' },
  approved: { label: '已审核', tone: 'success' },
  changes_requested: { label: '需修改', tone: 'warning' },
}

export const INQUIRY_STATUS_META: Record<string, { label: string; tone: 'warning' | 'info' | 'success' }> = {
  new: { label: '待联系', tone: 'warning' },
  working: { label: '处理中', tone: 'info' },
  done: { label: '已完成', tone: 'success' },
}

export const INQUIRY_INTENT_LABELS: Record<string, string> = {
  solution: '解决方案选型',
  product: '产品咨询与选型',
  support: '技术服务与支持',
}

export function livePageHref(collectionSlug: string | undefined, slug: unknown): string | null {
  if (!collectionSlug) return null
  if (collectionSlug === 'resources') return '/support'
  if (typeof slug !== 'string' || !slug.trim()) return null
  const clean = encodeURIComponent(slug.trim())
  switch (collectionSlug) {
    case 'solutions': return `/solutions/${clean}`
    case 'products': return `/products/${clean}`
    case 'cases': return `/cases/${clean}`
    case 'articles': return `/insights/${clean}`
    default: return null
  }
}

export function filterListHref(collectionSlug: string, field: string, value: string): string {
  const params = new URLSearchParams()
  params.set(`where[or][0][and][0][${field}][equals]`, value)
  return `/admin/collections/${collectionSlug}?${params.toString()}`
}
