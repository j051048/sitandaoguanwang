import { APIError, type PayloadRequest } from 'payload'
import { matchesReview, reviewFingerprint } from '../lib/review-version'
import { categories } from '../lib/constants'
import { schoolDaySteps } from '../data/school-day'
import { selectorEnabled, selectorPath } from '../lib/school-selector/input'
import { canPublish } from '../lib/workflow'

type Row = Record<string, any>
const stale = () => new APIError('稿件已更新。请刷新后核对最新内容，再重新送审或处理。', 409, undefined, true)
const reset = {
  reviewStatus: 'draft', reviewFingerprint: null, reviewedBy: null, reviewedAt: null,
  submittedAt: null, reviewNote: null, publishAt: null, publishAttempts: 0, lastPublishError: null,
}

// Returns true when a transition must run all prepublication checks, even when writing a draft.
export function guardReview(collection: string, data: Row, previous: Row | undefined, req: PayloadRequest, context: Row = {}) {
  const old = previous || {}
  const merged = { ...old, ...data }
  const current = reviewFingerprint(collection, merged)
  const unchanged = !previous || current === reviewFingerprint(collection, old)
  const reviewer = canPublish(req.user?.role)
  const now = new Date().toISOString()

  if (context.scheduledFailure || context.scheduledPublish) {
    if (context.scheduleVersion !== old.updatedAt || old._status !== 'draft' || !old.publishAt) throw stale()
    if (context.scheduledFailure) return false
    if (!unchanged || old.reviewStatus !== 'approved' || !matchesReview(collection, old) ||
      !old.reviewedBy || !old.reviewedAt || Date.parse(old.publishAt) > Date.now()) {
      throw new APIError('此稿尚未审核或审核已失效，请重新送审并核对预约时间。', 400, undefined, true)
    }
    data.publishAttempts = 0
    return true
  }
  if (context.restoreDraft) {
    if (!previous || old.updatedAt !== context.restoreDraft) throw stale()
    Object.assign(data, reset, { _status: 'draft', reviewNote: '已从历史记录恢复，请确认内容和授权后重新送审。' })
    return false
  }

  const baseVersion = req.headers?.get('x-zhz-draft-version')
  if (previous && baseVersion && old.updatedAt !== baseVersion) throw stale()

  const decision = context.reviewDecision
  if (decision) {
    if (!reviewer) throw new APIError('仅审核员和管理员可处理审核。', 403, undefined, true)
    if (!unchanged || old.reviewStatus !== 'pending' || old._status !== 'draft' ||
      old.updatedAt !== decision.updatedAt || old.reviewFingerprint !== decision.fingerprint ||
      (decision.approve && !matchesReview(collection, old))) throw stale()
    Object.assign(data, {
      reviewStatus: decision.approve ? 'approved' : 'changes_requested',
      reviewNote: decision.note || null, reviewedBy: req.user!.id, reviewedAt: now,
      reviewFingerprint: decision.approve ? current : null,
      ...(!decision.approve && { publishAt: null }),
    })
    return decision.approve
  }

  if (data.reviewStatus && ['approved', 'changes_requested'].includes(data.reviewStatus) && data.reviewStatus !== old.reviewStatus) {
    throw new APIError('请在审核队列中核对最新版本并处理。', 403, undefined, true)
  }
  if (data.publishAt && !reviewer && data.publishAt !== old.publishAt) {
    throw new APIError('只有审核员或管理员可以预约发布。', 403, undefined, true)
  }
  const submit = data.reviewStatus === 'pending' && (old.reviewStatus !== 'pending' || !old.reviewFingerprint)
  for (const key of Object.keys(reset)) {
    if (key !== 'publishAt') data[key] = old[key] ?? reset[key as keyof typeof reset]
  }
  if (reviewer && data.publishAt !== undefined && old.publishAt !== data.publishAt) {
    data.publishAttempts = 0
    data.lastPublishError = null
  }
  if (submit) {
    if (!previous || merged._status !== 'draft') throw new APIError('请先保存草稿，再提交审核。', 400, undefined, true)
    Object.assign(data, { reviewStatus: 'pending', submittedAt: now, reviewedBy: null, reviewedAt: null, reviewFingerprint: current })
    return true
  }
  if (['pending', 'approved'].includes(old.reviewStatus) && (!unchanged || !matchesReview(collection, old))) {
    Object.assign(data, reset, { reviewNote: '内容已变更或旧版审核记录不完整，请重新送审。' })
  }
  if (merged._status === 'published') {
    // Direct publication by an authorized person is not an approval of an unrelated draft.
    if (data.reviewStatus !== 'approved') Object.assign(data, reset)
    data.publishAttempts = 0
    data.lastPublishError = null
  }
  return false
}

export async function checkReferences(doc: Row, req: PayloadRequest) {
  for (const collection of ['products', 'solutions'] as const) {
    if (!Array.isArray(doc[collection]) || !doc[collection].length) continue
    const ids = [...new Set(doc[collection].map((entry: any) => Number(entry?.id ?? entry)))]
    const result = await req.payload.find({
      collection, where: { and: [{ id: { in: ids } }, { _status: { equals: 'published' } }] },
      depth: 0, limit: ids.length, draft: false, req, select: { title: true },
    })
    if (result.totalDocs !== ids.length) {
      throw new APIError(`关联的${collection === 'products' ? '产品' : '解决方案'}已撤下或不存在，请重新选择或解除关联。`, 400, undefined, true)
    }
  }
  const media = [doc.image, doc.file, ...(doc.gallery || []).map((item: Row) => item.image)]
    .filter(Boolean).map(item => Number(item?.id ?? item))
  if (media.length) {
    const result = await req.payload.count({ collection: 'media', where: { id: { in: media } }, req })
    if (result.totalDocs !== new Set(media).size) throw new APIError('图片或附件已失效，请重新选择后再试。', 400, undefined, true)
  }
}

const staticPaths = new Set(['/', '/products', '/solutions', '/cases', '/insights', '/research', '/about', '/about/qualifications',
  '/support', '/privacy', '/terms', '/contact', '/search', '/compare', '/solutions/school-food-safety', '/support/school-kitchen'])
const anchors = new Map([
  ['/contact', ['inquiry-form']],
  ['/solutions/school-food-safety', ['workflow', 'capabilities', 'school-equipment', 'school-day', 'sample-selection',
    'school-questions', ...schoolDaySteps.map(step => 'school-day-' + step.id)]],
  ['/support/school-kitchen', ['testing', 'retention', 'menu', 'patrol']],
])

// Validate known destinations locally. Never make a server request to an editor-supplied URL.
export async function checkHighlightLink(href: string, req: PayloadRequest) {
  const invalid = () => new APIError('找不到此站内页面。请复制官网公开页面的路径，或选择已发布的产品和方案。', 400, undefined, true)
  if (!/^\/(?!\/)/.test(href) || /[\\\s]|%2f|%5c/i.test(href)) throw invalid()
  const url = new URL(href, 'https://website.invalid')
  const path = url.pathname.replace(/^\/en(?=\/|$)/, '').replace(/\/$/, '') || '/'
  const known = anchors.get(path)
  if (url.hash && known && !known.includes(url.hash.slice(1))) {
    throw new APIError('此页面没有对应的跳转位置，请核对 # 后的名称或删除该片段。', 400, undefined, true)
  }
  if (staticPaths.has(path) || (selectorEnabled && path === selectorPath)) return
  if (categories.some(category => path === '/products/category/' + category.slug)) return
  const match = /^\/(products|solutions|cases|insights)\/([a-z0-9-]+)$/.exec(path)
  if (!match) throw invalid()
  const collection = (match[1] === 'insights' ? 'articles' : match[1]) as 'articles' | 'products' | 'solutions' | 'cases'
  const result = await req.payload.count({
    collection, where: { and: [{ slug: { equals: match[2] } }, { _status: { equals: 'published' } }] }, req,
  })
  if (!result.totalDocs) throw invalid()
}
