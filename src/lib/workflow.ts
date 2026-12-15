import { isSoftwareProduct } from './product-kind'
import { hasProductCover } from './content-image'

export type Role = 'admin' | 'editor' | 'reviewer'

export const REVIEW_STATUSES = ['draft', 'pending', 'approved', 'changes_requested'] as const
export type ReviewStatus = (typeof REVIEW_STATUSES)[number]

export const REVIEW_STATUS_LABELS: Record<ReviewStatus, string> = {
  draft: '草稿',
  pending: '待处理',
  approved: '已确认',
  changes_requested: '待修改',
}

/** 发布权限：管理员/审核员可直接发布与下架；编辑只能保存草稿并提交审核。 */
export function canPublish(role?: string | null) {
  return role === 'admin' || role === 'reviewer'
}

type WorkflowFieldError = {
  path: string
  label: string
  message: string
}

type PublicationInput = {
  collection?: string | null
  image?: unknown
  imagePath?: unknown
  title?: unknown
  slug?: unknown
  productKind?: unknown
  model?: unknown
  category?: unknown
  description?: unknown
  evidence?: unknown
  sourceUrl?: unknown
  authorization?: unknown
}

function text(value: unknown) {
  return typeof value === 'string' ? value.trim() : ''
}

export class PublicationError extends Error {
  constructor(
    message: string,
    readonly status: 400 | 403,
    readonly errors: WorkflowFieldError[] = [],
  ) {
    super(message)
    this.name = 'PublicationError'
  }
}

/**
 * 手动发布、审核通过、API 与定时发布共用的服务端校验。
 * 只校验会直接造成线上破窗或无法定位内容的字段：产品必须有标题/网址/型号/
 * 分类/摘要/封面；首页轮播必须有标题与封面。列表、详情页会直接读取这些字段。
 */
export function publicationProblems(input: PublicationInput): WorkflowFieldError[] {
  const problems: WorkflowFieldError[] = []
  const push = (path: string, label: string, message: string) => problems.push({ path, label, message })

  if (input.collection === 'products') {
    if (!text(input.title)) push('title', '标题', '发布产品前，请填写产品标题。')
    if (!text(input.slug)) push('slug', '网址', '发布产品前，请填写产品网址（仅小写字母、数字和短横线）。')
    if (!text(input.model) && !isSoftwareProduct({ slug: text(input.slug), category: text(input.category), productKind: text(input.productKind) })) push('model', '型号', '发布前请填写产品型号。软件平台请先选择对应的产品类型。')
    if (!text(input.category)) push('category', '分类', '发布产品前，请选择产品分类，否则官网列表与筛选找不到它。')
    if (text(input.description).length < 10) push('description', '简介', '发布产品前，请在简介里写清用途与适用场景（至少 10 个字）。')
    if (!hasProductCover(input.image, input.imagePath)) push('image', '封面图片', '发布产品前，请上传或选择一张封面图片。')
  }

  if (input.collection === 'home-highlights') {
    if (!text(input.title)) push('title', '标题', '发布首页轮播前，请填写轮播标题。')
    if (!hasProductCover(input.image, input.imagePath)) push('image', '封面图片', '发布首页轮播前，请上传或选择封面图片。')
  }

  if (input.collection && input.collection !== 'products' && input.collection !== 'home-highlights') {
    if (!text(input.title)) push('title', '标题', '请填写正式标题。')
    if (!text(input.description)) push('description', '简介', '请填写一句话简介。')
  }
  if (!text(input.evidence)) push('evidence', '资料依据', '请注明可核对的来源，例如规格书名称和页码、发布文件或授权记录。')
  if (input.collection === 'cases' && !text(input.authorization)) {
    push('authorization', '公开授权', '请填写公开范围和授权依据，确认素材已脱敏。')
  }
  if (text(input.sourceUrl)) {
    try {
      const url = new URL(text(input.sourceUrl))
      if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) throw new Error()
    } catch { push('sourceUrl', '参考网址', '请输入完整的 http 或 https 网址，或清空此选填项。') }
  }
  return problems
}

export function assertPublication(input: PublicationInput & { role?: string | null; status?: string | null }) {
  if (input.status !== 'published') return
  if (!canPublish(input.role)) {
    throw new PublicationError('当前账号不能直接发布，请先保存草稿并提交审核。', 403)
  }
  const errors = publicationProblems(input)
  if (errors.length) {
    throw new PublicationError(errors.map(error => error.message).join(' '), 400, errors)
  }
}

export function publicationHint(input: PublicationInput & { role?: string | null }): string {
  if (!canPublish(input.role)) return '当前账号可以保存草稿；提交审核后由审核员或管理员发布。'
  const problems = publicationProblems(input)
  return problems.map(item => item.message).join(' ')
}
