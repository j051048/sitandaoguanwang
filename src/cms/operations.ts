import { APIError, type CollectionConfig, type Payload } from 'payload'
import { createHmac } from 'node:crypto'
import { isAdmin, isStaff } from './access'

function requestHash(req: { ip?: string | null }) {
  if (!req.ip || !process.env.PAYLOAD_SECRET) return null
  return createHmac('sha256', process.env.PAYLOAD_SECRET).update(req.ip).digest('hex').slice(0, 32)
}

export type AuditAction = 'create' | 'update' | 'publish' | 'delete' | 'login' | 'logout' | 'convert' | 'schedule'

const LEAD_STAGE_CN: Record<string, string> = {
  new: '新转入',
  contacted: '已初步联系',
  qualified: '已确认需求',
  proposal: '已出方案/报价',
  won: '已成交',
  lost: '已关闭',
}

export async function writeAuditLog(
  payload: Payload,
  req: { user?: { id?: number | string; email?: string } | null; ip?: string | null },
  entry: { action: AuditAction; collection: string; documentId?: string | number | null; label?: string | null; summary: string },
) {
  try {
    await payload.create({
      collection: 'audit-logs',
      overrideAccess: true,
      // Reuse the request transaction. A separate connection would wait on the
      // user/document row lock held by the caller (login deadlocked this way).
      req: req as any,
      data: {
        action: entry.action,
        collection: entry.collection,
        documentId: entry.documentId != null ? String(entry.documentId) : null,
        label: entry.label || null,
        summary: entry.summary,
        user: req.user?.id ?? null,
        userEmail: req.user?.email || 'system',
        ipHash: requestHash(req),
      } as any,
    })
  } catch (error) {
    // 审计失败不能阻断业务写入；但仍要在服务端日志中留痕。
    console.error('[audit] 操作日志写入失败', error instanceof Error ? error.message : 'unknown')
  }
}

export const AuditLogs: CollectionConfig = {
  slug: 'audit-logs',
  labels: { singular: '操作记录', plural: '操作记录' },
  admin: {
    useAsTitle: 'summary',
    group: '系统与工具',
    hideAPIURL: true,
    defaultColumns: ['createdAt', 'user', 'action', 'collection', 'label', 'summary'],
    components: { views: { list: { Component: '/cms/SafeListView#SafeListView' } } },
    description: '自动记录同事的登录、发布、修改和删除操作，方便事后核对谁改了哪一条，系统自动记账不需要手动操作。',
  },
  access: { read: isAdmin, create: () => false, update: () => false, delete: () => false },
  fields: [
    { name: 'action', label: '操作类型', type: 'select', required: true, options: [
      { label: '新建', value: 'create' }, { label: '修改', value: 'update' }, { label: '发布上线', value: 'publish' },
      { label: '删除', value: 'delete' }, { label: '登录后台', value: 'login' }, { label: '退出后台', value: 'logout' },
      { label: '转跟进单', value: 'convert' }, { label: '预约发布', value: 'schedule' },
    ] },
    {
      name: 'collection',
      label: '所属栏目',
      type: 'text',
      required: true,
      admin: { components: { Cell: '/cms/StatusBadge#AuditCollectionCell' } },
    },
    { name: 'documentId', label: '条目编号', type: 'text' },
    { name: 'label', label: '涉及内容', type: 'text' },
    { name: 'summary', label: '具体说明', type: 'textarea', required: true },
    { name: 'user', label: '操作同事', type: 'relationship', relationTo: 'users' },
    { name: 'userEmail', label: '账号邮箱', type: 'text', admin: { readOnly: true } },
    { name: 'ipHash', label: '脱敏网络标识', type: 'text', admin: { readOnly: true, description: '仅用于安全防刷的脱敏标识，不记录明文网络地址。' } },
  ],
}

export const SeoAudits: CollectionConfig = {
  slug: 'seo-audits',
  labels: { singular: '网站体检记录', plural: '网站体检记录' },
  admin: {
    useAsTitle: 'id',
    group: '系统与工具',
    hideAPIURL: true,
    defaultColumns: ['createdAt', 'status', 'user', 'durationMs'],
    components: { views: { list: { Component: '/cms/SafeListView#SafeListView' } } },
    description: '这里保存着历史体检档案。如需重新体检，请点左侧最底部的「一键网站体检」。',
  },
  access: { read: isStaff, create: () => false, update: () => false, delete: isAdmin },
  fields: [
    { name: 'status', label: '体检结果', type: 'select', required: true, options: [
      { label: '全部正常', value: 'pass' }, { label: '有可优化项', value: 'warn' }, { label: '有待处理项', value: 'fail' },
    ] },
    { name: 'siteUrl', label: '检查的网址', type: 'text', required: true },
    { name: 'durationMs', label: '检查耗时（毫秒）', type: 'number' },
    { name: 'results', label: '详细结果明细', type: 'json', required: true },
    { name: 'user', label: '发起同事', type: 'relationship', relationTo: 'users' },
  ],
}

export const Leads: CollectionConfig = {
  slug: 'leads',
  labels: { singular: '跟进单', plural: '客户跟进单' },
  admin: {
    useAsTitle: 'reference',
    group: '客户留言',
    hideAPIURL: true,
    defaultColumns: ['reference', 'name', 'status', 'owner', 'updatedAt'],
    components: { views: { list: { Component: '/cms/SafeListView#SafeListView' } } },
    description: '选用的商机追踪表：对于需要长期报价、走招投标流程的高意向客户，可在「客户咨询」详情右侧点「转成客户跟进单」后，在这里按阶段跟踪。普通咨询直接在「客户咨询」里改状态即可。',
  },
  access: { read: isStaff, create: () => false, update: isStaff, delete: isAdmin },
  trash: true,
  hooks: {
    afterChange: [async ({ doc, previousDoc, operation, req, context }) => {
      if (context?.seed) return doc
      if (operation === 'create' || doc.status !== previousDoc?.status) {
        const stageText = LEAD_STAGE_CN[doc.status || 'new'] || doc.status || '新转入'
        await writeAuditLog(req.payload, req, {
          action: operation === 'create' ? 'convert' : 'update',
          collection: 'leads',
          documentId: doc.id,
          label: doc.reference,
          summary: `${operation === 'create' ? '咨询转为客户跟进单' : '更新跟进阶段'}（阶段：${stageText}）`,
        })
      }
      return doc
    }],
  },
  fields: [
    { name: 'inquiry', label: '原始客户留言', type: 'relationship', relationTo: 'inquiries', required: true, unique: true, index: true, admin: { readOnly: true, description: '每条留言最多转成一张跟进单，避免重复跟进。' } },
    { name: 'inquiryDetails', type: 'ui', admin: { components: { Field: '/cms/InquiryDetails#LeadInquiryDetails' } } },
    { name: 'reference', label: '跟进单号', type: 'text', required: true, unique: true, admin: { readOnly: true } },
    { name: 'name', label: '客户姓名', type: 'text', required: true, admin: { readOnly: true } },
    { name: 'contact', label: '电话或邮箱', type: 'text', required: true, admin: { readOnly: true } },
    { name: 'organization', label: '客户单位', type: 'text', admin: { readOnly: true } },
    { name: 'subject', label: '意向产品或方案', type: 'text', admin: { readOnly: true } },
    { name: 'message', label: '客户原始留言', type: 'textarea', admin: { readOnly: true } },
    {
      name: 'status', label: '当前商机阶段', type: 'select', defaultValue: 'new', options: [
        { label: '新转入', value: 'new' }, { label: '已初步联系', value: 'contacted' }, { label: '已确认需求', value: 'qualified' },
        { label: '已出方案/报价', value: 'proposal' }, { label: '已成交', value: 'won' }, { label: '已关闭', value: 'lost' },
      ], admin: { position: 'sidebar' },
    },
    { name: 'owner', label: '负责同事', type: 'relationship', relationTo: 'users', admin: { position: 'sidebar' } },
    { name: 'notes', label: '商机跟进记录', type: 'textarea', admin: { position: 'sidebar', placeholder: '记录客户预算、投标时间节点、下次联系计划…', description: '仅公司内部同事可见。' } },
    { name: 'convertedAt', label: '转单时间', type: 'date', required: true, admin: { readOnly: true } },
    { name: 'convertedBy', label: '转单同事', type: 'relationship', relationTo: 'users', admin: { readOnly: true } },
  ],
}

function canCurateKnowledge({ req }: { req: { user?: { role?: string } | null } }) {
  return req.user?.role === 'admin' || req.user?.role === 'reviewer'
}

export const Knowledge: CollectionConfig = {
  slug: 'knowledge',
  labels: { singular: '资料条目', plural: '公司资料库' },
  admin: {
    useAsTitle: 'title',
    group: '系统与工具',
    hideAPIURL: true,
    defaultColumns: ['title', 'category', 'visibility', 'aiUse', 'updatedAt'],
    components: { views: { list: { Component: '/cms/SafeListView#SafeListView' } } },
    description: '用来存放公司标准简介、常见客户问答和业务口径（不会直接显示在官网栏目里）。只有勾选右侧「允许写稿助手参考」的条文，才会在使用智能写稿助手时被引用。',
  },
  access: {
    read: ({ req }) => {
      if (!req.user) return { visibility: { equals: 'public' } }
      if (req.user.role === 'admin') return true
      return { visibility: { in: ['public', 'internal'] } }
    },
    create: canCurateKnowledge,
    // Confidential records are invisible to non-admins. Returning a Where also
    // prevents a reviewer from updating one by guessing its id.
    update: ({ req }) => {
      if (!req.user) return false
      if (req.user.role === 'admin') return true
      if (!canCurateKnowledge({ req })) return false
      return { visibility: { in: ['public', 'internal'] } }
    },
    delete: isAdmin,
  },
  hooks: {
    beforeValidate: [({ data, originalDoc, req, operation }) => {
      if (req.user?.role === 'admin') return data
      if (data?.visibility === 'confidential') {
        throw new APIError('只有管理员可以创建或调整保密条目。', 403, undefined, true)
      }
      if (operation === 'update' && data?.visibility !== undefined && data.visibility !== originalDoc?.visibility) {
        throw new APIError('只有管理员可以调整知识条目的密级。', 403, undefined, true)
      }
      return data
    }],
  },
  fields: [
    { name: 'title', label: '资料主题', type: 'text', required: true, admin: { placeholder: '例如：公司标准 100 字简介 / 售后质保标准话术' } },
    { name: 'summary', label: '简短摘要', type: 'textarea', required: true, admin: { description: '若保密级别设为「公开」，这段摘要可能对外展示，不要写内部底价或敏感信息。' } },
    {
      name: 'body',
      label: '详细内容 / 标准问答',
      type: 'textarea',
      required: true,
      access: {
        read: ({ req, doc }) => Boolean(req.user) && (req.user?.role === 'admin' || (doc as { visibility?: string } | undefined)?.visibility !== 'confidential'),
      },
    },
    {
      name: 'category', label: '所属类别', type: 'select', required: true, options: [
        { label: '公司介绍', value: 'company' }, { label: '产品资料', value: 'product' }, { label: '技术问答', value: 'technology' },
        { label: '行业背景', value: 'industry' }, { label: '解决方案', value: 'solution' }, { label: '案例素材', value: 'case' },
        { label: '售后服务', value: 'support' }, { label: '业务话术', value: 'sales' },
      ],
    },
    {
      name: 'visibility', label: '可见范围', type: 'select', required: true, defaultValue: 'internal', options: [
        { label: '公开（可对外展示）', value: 'public' }, { label: '仅内部同事可见（默认）', value: 'internal' }, { label: '高度保密（仅管理员）', value: 'confidential' },
      ], admin: { position: 'sidebar', description: '平时选默认的「仅内部同事可见」就行；涉及客户合同或未公开参数请选「高度保密」。' },
    },
    { name: 'aiUse', label: '允许写稿助手参考', type: 'checkbox', defaultValue: false, admin: { position: 'sidebar', description: '打勾后，用「智能写稿助手」写新闻时会参考这条标准口径；高度保密条目永远不会被发给外部模型。' } },
    { name: 'sourceUrl', label: '参考链接（选填）', type: 'text' },
    { name: 'owner', label: '维护同事', type: 'relationship', relationTo: 'users' },
    {
      name: 'internalNote',
      label: '内部备注（选填）',
      type: 'textarea',
      access: {
        read: ({ req, doc }) => Boolean(req.user) && (req.user?.role === 'admin' || (doc as { visibility?: string } | undefined)?.visibility !== 'confidential'),
      },
      admin: { description: '仅公司内部同事可见，绝不会对外展示。' },
    },
  ],
}
