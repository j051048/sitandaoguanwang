import { randomUUID } from 'node:crypto'
import type { CollectionConfig, Field } from 'payload'
import { APIError, ValidationError } from 'payload'
import { revalidateTag } from 'next/cache'
import { isAdmin, isStaff, publicOrStaff, selfOrAdmin } from './access'
import {
  assertPublication,
  canPublish,
  publicationProblems,
  PublicationError,
} from '@/lib/workflow'
import { validateImportedImagePath } from '@/lib/content-image'
import { IMAGE_MIME_TYPES, MEDIA_ADVICE, imagePixelProblems, inspectUploadImage, mediaSizeProblem, normalizeUploadImage } from '@/lib/media-guidance'
import { stashOriginal, storeOriginal, takeOriginal } from '@/lib/media-originals'
import { assertMediaDeletable } from '@/lib/media-references'
import { sql } from '@payloadcms/db-postgres'
import { mergeParameterTranslations, translationValue } from '@/lib/english-merge'
import { guardReview, checkReferences, checkHighlightLink } from './review-guard'
import { writeAuditLog } from './operations'

const blockFields: Field[] = [
  { name: 'heading', label: '段落小标题（选填）', type: 'text', admin: { placeholder: '例如：现场痛点、核心优势、技术特点' } },
  { name: 'text', label: '段落正文', type: 'textarea', required: true, admin: { placeholder: '在这里输入这一段的具体内容…' } },
]

const namedItems = (name: string, label: string, singular: string, placeholder: string): Field => ({
  name,
  label,
  type: 'array',
  labels: { singular, plural: label },
  admin: {
    initCollapsed: true,
    components: { RowLabel: '/cms/ArrayRowLabels#TextItemRowLabel' },
    description: `点开某一条即可修改，点下方按钮可新增${singular}。`,
  },
  fields: [{ name: 'text', label: '内容', type: 'text', required: true, admin: { placeholder } }],
})

const mediaGallery = (name: string, label: string, singular: string): Field => ({
  name,
  label,
  type: 'array',
  labels: { singular, plural: label },
  admin: {
    initCollapsed: true,
    components: { RowLabel: '/cms/ArrayRowLabels#MediaItemRowLabel' },
    description: '按顺序展示在详情页。新增图片请点「上传图片」；历史图片路径由系统沿用，平时不用改。',
  },
  fields: [
    {
      name: 'image',
      label: '上传图片',
      type: 'upload',
      relationTo: 'media',
      filterOptions: { mimeType: { in: ['image/jpeg', 'image/png', 'image/webp'] } },
    },
    {
      name: 'imagePath',
      label: '历史图片路径（系统沿用）',
      type: 'text',
      validate: validateImportedImagePath,
      admin: { description: '新图请直接上传，这里不用手动填写。' },
    },
    { name: 'label', label: '图片说明（选填）', type: 'text' },
  ],
})

const OUTCOME_CN: Record<string, string> = {
  '': '未填写', contacted: '已联系待决策', quoted: '已报价', won: '已成交', deferred: '暂缓', lost: '未成交', invalid: '无效留言',
}

const STATUS_CN: Record<string, string> = {
  draft: '草稿',
  published: '已发布',
  new: '待跟进',
  working: '跟进中',
  done: '已完成',
  pending: '待审核',
  approved: '审核通过',
  changes_requested: '退回修改',
  sent: '已发送',
  disabled: '未开启提醒',
  failed: '发送失败',
}

function buildCommonFields(hideCover = false): Field[] {
  return [
    {
      name: 'title',
      label: '标题',
      type: 'text',
      required: true,
      admin: { placeholder: '输入展示在官网上的正式名称或标题', components: { Cell: '/cms/TitleCell#TitleCell' } },
    },
    {
      name: 'description',
      label: '一句话简介',
      type: 'textarea',
      required: true,
      admin: {
        description: '展示在列表卡片和详情页顶部，建议 1–2 句话说清重点。',
        placeholder: '简单概括核心用途、看点或主要内容…',
      },
    },
    {
      name: 'image',
      label: '封面图片',
      type: 'upload',
      relationTo: 'media',
      filterOptions: { mimeType: { in: ['image/jpeg', 'image/png', 'image/webp'] } },
      admin: {
        hidden: hideCover,
        components: { Cell: '/cms/CoverCell#CoverCell', afterInput: ['/cms/EditingControls#ImportedCover'] },
        description: '点左侧「创建新条目」从电脑上传新图，或点「从现有中选择」选用图库旧图；保存后点右上角「发布到官网」才会换掉线上封面。',
      },
    },
    {
      name: 'evidence',
      label: '资料来源与审核依据',
      type: 'textarea',
      access: { read: ({ req }) => Boolean(req.user) },
      admin: { description: '送审或发布前填写。请注明资料名称及页码、负责人确认记录或授权范围。仅后台可见。' },
    },
    {
      name: 'reviewStatus',
      label: '审核状态',
      type: 'select',
      defaultValue: 'draft',
      options: [
        { label: '待整理', value: 'draft' },
        { label: '待审核', value: 'pending' },
        { label: '已审核', value: 'approved' },
        { label: '需修改', value: 'changes_requested' },
      ],
      access: { create: ({ req }) => Boolean(req.user), update: ({ req }) => Boolean(req.user) },
      admin: { hidden: true },
    },
    {
      name: 'reviewNote',
      label: '审核意见或退回原因',
      type: 'textarea',
      access: { read: ({ req }) => Boolean(req.user), update: ({ req }) => Boolean(req.user) },
      admin: { hidden: true },
    },
    {
      name: 'reviewedBy',
      label: '最近审核人',
      type: 'relationship',
      relationTo: 'users',
      access: { read: ({ req }) => Boolean(req.user), update: ({ req }) => Boolean(req.user) },
      admin: { hidden: true },
    },
    {
      name: 'reviewFingerprint',
      label: '审核版本指纹',
      type: 'text',
      access: { read: ({ req }) => Boolean(req.user), update: ({ req }) => Boolean(req.user) },
      admin: { hidden: true },
    },
    {
      name: 'submittedAt',
      label: '送审时间',
      type: 'date',
      access: { read: ({ req }) => Boolean(req.user), update: ({ req }) => Boolean(req.user) },
      admin: { hidden: true },
    },
    {
      name: 'reviewedAt',
      label: '审核时间',
      type: 'date',
      access: { read: ({ req }) => Boolean(req.user), update: ({ req }) => Boolean(req.user) },
      admin: { hidden: true },
    },
    {
      name: 'featured',
      label: '放到首页展示',
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar', description: '打勾后，这条内容会优先出现在官网首页推荐位。' },
    },
    {
      name: 'sortOrder',
      label: '展示顺序（越小越靠前）',
      type: 'number',
      defaultValue: 100,
      admin: { position: 'sidebar', description: '平时不用改（默认 100）；想让它排在最前面可改成 10。' },
    },
    {
      name: 'publishAt',
      label: '预约自动发布时间（选填）',
      type: 'date',
      access: { read: ({ req }) => Boolean(req.user), update: ({ req }) => canPublish(req.user?.role) },
      admin: {
        position: 'sidebar',
        date: { pickerAppearance: 'dayAndTime' },
        description: '定时发布须先审核通过。修改已审核内容后请重新送审并核对预约。',
      },
    },
    {
      name: 'publishAttempts',
      label: '定时发布尝试次数',
      type: 'number',
      defaultValue: 0,
      admin: { hidden: true },
    },
    {
      name: 'lastPublishError',
      label: '最近一次预约发布失败原因',
      type: 'textarea',
      access: { read: ({ req }) => Boolean(req.user) },
      admin: { position: 'sidebar', readOnly: true, condition: data => Boolean(data?.lastPublishError) },
    },
    {
      name: 'lastEditedBy',
      label: '最近修改人',
      type: 'relationship',
      relationTo: 'users',
      access: { read: ({ req }) => Boolean(req.user), update: () => false },
      admin: { position: 'sidebar', readOnly: true, description: '每次保存时系统自动记录。' },
    },
  ]
}

function buildAdvancedFields(extraFields: Field[] = []): Field {
  return {
    type: 'collapsible',
    label: '更多设置（平时不用改）',
    admin: { initCollapsed: true },
    fields: [
      {
        name: 'sourceUrl',
        label: '外部参考网址（选填）',
        type: 'text',
        admin: { description: '如内容摘自公开报道或旧站链接，可填在这里方便备查，平时留空即可。' },
      },
      ...extraFields,
      {
        name: 'slug',
        label: '页面网址后缀（系统自动生成）',
        defaultValue: () => randomUUID(),
        type: 'text',
        required: true,
        unique: true,
        index: true,
        admin: { description: '系统会自动生成，平时不要改；修改已发布页面的后缀会导致旧链接打不开。' },
        validate: (v: unknown) => typeof v === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v) || '仅支持小写英文、数字和短横线',
      },
      {
        name: 'imagePath',
        label: '旧站历史图片路径（系统沿用）',
        type: 'text',
        validate: validateImportedImagePath,
        admin: { description: '这是早期导入的旧图地址，不需要手动填。要换图请直接用上面的「封面图片」上传新图。' },
      },
    ],
  }
}

type ContentOptions = {
  hideCover?: boolean
  hidden?: boolean
  extraAdvancedFields?: Field[]
  description?: string
  listView?: string
}

function bilingualFields(slug: string): Field[] {
  if (!['products', 'solutions', 'articles', 'cases'].includes(slug)) return []
  return [{
    type: 'collapsible', label: '搜索与分享信息（选填）', admin: { initCollapsed: true },
    fields: [
      { name: 'coverAlt', label: '封面图片说明（中文）', type: 'text' },
      { name: 'coverAltEn', label: '封面图片说明（英文）', type: 'text', admin: { components: { Field: '/cms/EnglishReference#EnglishReference' } } },
      { name: 'seoTitle', label: '搜索标题（中文，选填）', type: 'text', admin: { placeholder: '留空就用页面标题；建议 30 字以内' } },
      { name: 'seoDescription', label: '搜索描述（中文，选填）', type: 'textarea', admin: { placeholder: '留空就用页面简介；建议 80 字以内' } },
      { name: 'seoTitleEn', label: '搜索标题（英文，选填）', type: 'text', admin: { components: { Field: '/cms/EnglishReference#EnglishReference' } } },
      { name: 'seoDescriptionEn', label: '搜索描述（英文，选填）', type: 'textarea', admin: { components: { Field: '/cms/EnglishReference#EnglishReference' } } },
    ],
  }, {
    type: 'collapsible', label: '中英对照与英文编辑（选填）', admin: { initCollapsed: true },
    fields: ['englishTitle', 'englishDescription', 'englishBody'].map((name, i) => ({
      name, type: 'textarea' as const, label: ['英文标题', '英文简介', '英文正文'][i],
      admin: { components: { Field: '/cms/EnglishReference#EnglishReference' } },
    })),
  }]
}

function content(
  slug: string,
  singularLabel: string,
  pluralLabel: string,
  fields: Field[],
  defaultColumns: string[] = ['title', '_status', 'updatedAt'],
  options: ContentOptions = {},
): CollectionConfig {
  return {
    slug,
    labels: { singular: singularLabel, plural: pluralLabel },
    admin: {
      useAsTitle: 'title',
      group: '日常内容',
      hidden: options.hidden,
      hideAPIURL: true,
      components: {
        views: { list: { Component: options.listView || '/cms/SafeListView#SafeListView' } },
        edit: {
          PublishButton: '/cms/EditingControls#GuidedPublish',
          beforeDocumentControls: [
            '/cms/MobileBackLink#MobileBackLink',
            '/cms/FormQuickNav#FormQuickNav',
            '/cms/SaveStatus#SaveStatus',
            '/cms/DraftPreviewButton#DraftPreviewButton',
            '/cms/EditingControls#ViewLivePage',
            '/cms/EditingControls#GuardedUnpublish',
            '/cms/VersionHistory#VersionHistory',
          ],
        },
      },
      description: options.description || '放心修改：打字时系统会自动存草稿；官网显示的是上一次发布的版本，没点右上角「发布到官网」之前看不到您正在改的内容。改完可以先点「预览效果」确认样子，满意再发布。',
      defaultColumns,
    },
    access: { read: publicOrStaff, create: isStaff, update: isStaff, delete: isAdmin },
    trash: true,
    versions: { drafts: { autosave: { interval: 1200, showSaveDraftButton: true } }, maxPerDoc: 30 },
    hooks: {
      beforeOperation: [async ({ operation, args, req }) => {
        if (operation !== 'update' || !('id' in args) || !args.id || !req.transactionID) return
        // Serialize a document's review, autosave, restore and publication before reading the latest draft.
        const transaction = req.payload.db.sessions?.[await req.transactionID]?.db as { execute: (query: ReturnType<typeof sql>) => Promise<unknown> } | undefined
        if (!transaction) throw new APIError('无法锁定稿件，请稍后重试。', 503, undefined, true)
        await transaction.execute(sql`SELECT pg_advisory_xact_lock(hashtext(${slug}), ${Number(args.id)}::integer)`)
      }],
      beforeChange: [async ({ data, originalDoc, req, context }) => {
        if (context?.seed) return data
        // Verified parameter backfill runs only through the admin-only maintenance
        // script, which validates the source, expected version, and fields itself.
        if (context?.maintenance === 'verified-product-parameter-backfill') {
          Object.assign(data, { reviewStatus: 'draft', reviewFingerprint: null, reviewedAt: null, reviewedBy: null, publishAt: null })
          return data
        }
        if (!context?.restoreDraft) {
          for (const key of ['englishTitle', 'englishDescription', 'englishBody', 'seoTitleEn', 'seoDescriptionEn', 'coverAltEn']) {
            if (key in data) data[key] = translationValue(data[key], originalDoc?.[key])
          }
          if (Array.isArray(data.parameters)) {
            data.parameters = mergeParameterTranslations(
              data.parameters as Parameters<typeof mergeParameterTranslations>[0],
              originalDoc?.parameters as Parameters<typeof mergeParameterTranslations>[1],
            ) as typeof data.parameters
          }
        }
        const status = data._status ?? originalDoc?._status
        const image = data.image === undefined ? originalDoc?.image : data.image
        const imagePath = data.imagePath === undefined ? originalDoc?.imagePath : data.imagePath
        const merged = { ...originalDoc, ...data }
        const publicationFields = {
          collection: slug,
          image,
          imagePath,
          title: merged.title,
          slug: merged.slug,
          model: merged.model,
          productKind: merged.productKind,
          category: merged.category,
          description: merged.description,
          evidence: merged.evidence,
          sourceUrl: merged.sourceUrl,
          authorization: merged.authorization,
        }
        const checking = guardReview(slug, data, originalDoc, req, context)
        if (context?.scheduledFailure) return data
        if (context?.restoreDraft) await checkReferences(merged, req)
        if (checking || status === 'published') {
          const problems = publicationProblems(publicationFields)
          if (problems.length && context?.scheduledPublish) throw new APIError(problems[0].message, 400, undefined, true)
          if (problems.length) throw new ValidationError({ collection: slug, req, errors: problems }, req.t)
          await checkReferences(merged, req)
        }
        if (slug === 'home-highlights' && (status === 'published' || checking)) {
          const slide = { ...originalDoc, ...data }
          if (slide.linkType === 'custom' && !/^\/(?![\/\\])/.test(slide.customHref || '')) {
            throw new APIError('请填写以单个 / 开头的站内路径。', 400, undefined, true)
          }
          if (slide.linkType === 'custom') await checkHighlightLink(slide.customHref, req)
          if (slide.linkType === 'product' || slide.linkType === 'solution') {
            const link = slide[slide.linkType]
            const id = typeof link === 'object' ? link?.id : link
            const target = id && await req.payload.findByID({
              collection: slide.linkType === 'product' ? 'products' : 'solutions',
              id, depth: 0, draft: false, disableErrors: true, req,
            })
            if (!target || target._status !== 'published') throw new APIError('请选择已经发布的产品或解决方案。', 400, undefined, true)
          }
        }
        if (context?.scheduledPublish) {
          const problems = publicationProblems(publicationFields)
          if (status !== 'published' || problems.length) {
            throw new APIError(problems.map(problem => problem.message).join(' ') || '定时发布校验未通过。', 400, undefined, true)
          }
          data.publishAt = null
          data.lastPublishError = null
          return data
        }
        if (req.user?.id != null) data.lastEditedBy = req.user.id
        const draftOnlyRequest = /(?:\?|&)draft=true(?:&|$)/.test(req.url ?? '')
        if (
          status === 'draft' &&
          !draftOnlyRequest && !context?.restoreDraft &&
          req.user?.role !== 'admin' &&
          req.user?.role !== 'reviewer'
        ) {
          const publicDoc = originalDoc?.id
            ? await req.payload.findByID({ collection: slug as 'products', id: originalDoc.id, draft: false, overrideAccess: true, req } as never) as { _status?: string } | null
            : null
          if (publicDoc?._status === 'published') {
            throw new APIError('撤下公开内容需要审核员或管理员操作。编辑请先保存草稿，公开版本会继续展示。', 403, undefined, true)
          }
        }
        if (status === 'published' && data.publishAt !== null) data.publishAt = null
        try {
          assertPublication({
            role: req.user?.role,
            status,
            ...publicationFields,
          })
        } catch (error) {
          if (!(error instanceof PublicationError)) throw error
          if (error.status === 403) throw new APIError(error.message, 403, undefined, true)
          throw new ValidationError({ collection: slug, req, errors: error.errors }, req.t)
        }
        return data
      }],
      afterChange: [async ({ doc, previousDoc, operation, req, context }) => {
        try { revalidateTag('catalog', { expire: 0 }) } catch {}
        if (context?.seed) return doc
        const becamePublished = doc._status === 'published' && previousDoc?._status !== 'published'
        const statusChanged = doc._status !== previousDoc?._status
        const reviewChanged = doc.reviewStatus !== previousDoc?.reviewStatus
        if (operation === 'create' || becamePublished || statusChanged || reviewChanged || context?.restoreDraft) {
          const stateText = STATUS_CN[doc._status || 'draft'] || doc._status || '草稿'
          await writeAuditLog(req.payload, req, {
            action: becamePublished ? 'publish' : operation === 'create' ? 'create' : 'update',
            collection: slug,
            documentId: doc.id,
            label: typeof doc.title === 'string' ? doc.title : null,
            summary: `${context?.restoreDraft ? '历史版本恢复为草稿 · ' : ''}${reviewChanged ? '审核：' + (STATUS_CN[doc.reviewStatus] || doc.reviewStatus) + ' · ' : ''}${becamePublished ? '发布' : operation === 'create' ? '新建' : '更新'}${singularLabel}（当前状态：${stateText}）`,
          })
        }
        return doc
      }],
      afterDelete: [async ({ doc, req }) => {
        try { revalidateTag('catalog', { expire: 0 }) } catch {}
        await writeAuditLog(req.payload, req, {
          action: 'delete',
          collection: slug,
          documentId: doc.id,
          label: typeof doc.title === 'string' ? doc.title : null,
          summary: `删除${singularLabel}「${typeof doc.title === 'string' ? doc.title : doc.id}」`,
        })
      }],
    },
    fields: [...buildCommonFields(options.hideCover), ...fields, ...bilingualFields(slug), buildAdvancedFields(options.extraAdvancedFields)],
  }
}

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: '账号', plural: '后台账号' },
  auth: {
    tokenExpiration: 8 * 60 * 60,
    maxLoginAttempts: 8,
    lockTime: 10 * 60 * 1000,
    // 生产域名是 https 时自动加 Secure；本地 http 预览仍可登录。
    cookies: {
      sameSite: 'Lax',
      secure: (process.env.NEXT_PUBLIC_SITE_URL ?? '').startsWith('https://'),
    },
  },
  admin: {
    useAsTitle: 'name',
    group: '系统与工具',
    hideAPIURL: true,
    hidden: ({ user }) => user?.role !== 'admin',
    defaultColumns: ['name', 'email', 'role', 'updatedAt'],
    components: { views: { list: { Component: '/cms/SafeListView#SafeListView' } } },
    description: '管理可以登录本后台的同事账号。给一起维护官网的内勤同事建号时，选默认的「管理员」即可共同管理全部栏目与客户留言。',
  },
  access: { create: isAdmin, read: selfOrAdmin, update: selfOrAdmin, delete: isAdmin, admin: ({ req }) => Boolean(req.user) },
  hooks: {
    afterLogin: [({ req, user }) => { void writeAuditLog(req.payload, req, { action: 'login', collection: 'users', documentId: user.id, label: user.name || user.email, summary: '登录管理后台' }) }],
    afterLogout: [({ req }) => { void writeAuditLog(req.payload, req, { action: 'logout', collection: 'users', documentId: req.user?.id, label: req.user?.name || req.user?.email, summary: '退出管理后台' }) }],
  },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'name', label: '同事姓名', type: 'text', required: true, admin: { width: '50%', placeholder: '例如：林小美' } },
        {
          name: 'role',
          label: '账号权限',
          type: 'select',
          required: true,
          defaultValue: 'admin',
          saveToJWT: true,
          options: [
            { label: '管理员（推荐，全部权限）', value: 'admin' },
            { label: '内容编辑（仅编辑和发布内容）', value: 'editor' },
            { label: '内容协管（兼容旧角色）', value: 'reviewer' },
          ],
          access: { create: ({ req }) => req.user?.role === 'admin', update: ({ req }) => req.user?.role === 'admin' },
          admin: { width: '50%', description: '保持默认的「管理员」即可，拥有发布内容、看留言和改联系方式的全部权限。' },
        },
      ],
    },
  ],
}

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: '图片或文件', plural: '图片与文件' },
  admin: {
    useAsTitle: 'alt',
    group: '日常内容',
    hideAPIURL: true,
    defaultColumns: ['filename', 'alt', 'mimeType', 'updatedAt'],
    components: { views: { list: { Component: '/cms/SafeListView#SafeListView' } } },
    description: `在这里上传官网要用的产品图、现场照片和供客户下载的 PDF 彩页（单个文件不超过 15 MB）。${MEDIA_ADVICE}误删的文件会先放进回收站，随时可以找回。`,
  },
  access: { read: () => true, create: isStaff, update: isStaff, delete: isAdmin },
  trash: true,
  upload: { staticDir: 'media', mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'application/pdf', 'text/plain'], imageSizes: [{ name: 'card', width: 720, height: 540, fit: 'inside', withoutEnlargement: true }] },
  hooks: {
    // 文件尺寸/方向/元数据处理必须在 generateFileData 之前完成，因此放在 beforeOperation；
    // 生产环境客户端直传时拿不到原图字节，这里会跳过，仅保留 15 MB 与 MIME 限制。
    beforeOperation: [async ({ req, operation, args }) => {
      const file = req.file
      if (!file) return
      // Payload deletes the previous files before beforeChange. Check references first.
      if (operation === 'update' || operation === 'updateByID') {
        const id = 'id' in args ? Number(args.id) : NaN
        if (!Number.isSafeInteger(id) || id <= 0) throw new APIError('请逐张更换图片，不能批量覆盖原文件。', 400, undefined, true)
        await assertMediaDeletable(id, req.payload, req.user)
      }
      const bytes = file.size ?? file.data?.length ?? 0
      const sizeProblem = mediaSizeProblem(bytes)
      if (sizeProblem) throw new APIError(sizeProblem, 413, undefined, true)
      if (!file.data || !Buffer.isBuffer(file.data)) return
      const mimeType = file.mimetype ?? ''
      // A04：先存档未处理的原始字节（含方向与元数据），再用摆正、去元数据的副本作为公开文件。
      // PDF 和纯文本也一并存档，方便日后下载原件核对。
      let stored
      try {
        stored = await storeOriginal({ data: file.data, mimeType })
      } catch {
        throw new APIError('原件存档失败，这次上传没有保存。请检查存档目录权限后重试。', 500, undefined, true)
      }
      stashOriginal(req, stored)
      if (!IMAGE_MIME_TYPES.includes(mimeType as (typeof IMAGE_MIME_TYPES)[number])) return
      const inspected = await inspectUploadImage(file.data)
      const problems = imagePixelProblems(inspected.width, inspected.height)
      if (problems.length) throw new APIError(problems.join(' '), 400, undefined, true)
      const normalized = await normalizeUploadImage(file.data, mimeType)
      file.data = normalized.data
      file.size = normalized.data.length
    }],
    beforeChange: [async ({ data, operation, originalDoc, req }) => {
      // Payload moves files to trash through an update, without running beforeDelete.
      if (operation === 'update' && originalDoc && (data.deletedAt || req.file)) {
        await assertMediaDeletable(Number(originalDoc.id), req.payload, req.user)
      }
      const stored = takeOriginal(req)
      if (stored) {
        data.originalArchive = 'archived'
        data.originalPath = stored.relativePath
        data.originalSha256 = stored.sha256
        data.originalBytes = stored.bytes
      } else if (operation === 'create' && !(data as { originalArchive?: string }).originalArchive) {
        // 客户端直传或纯文本文件：如实标识“没有存档原件”，而不是假装有。
        data.originalArchive = 'unavailable'
      }
      return data
    }],
    beforeDelete: [async ({ id, req }) => {
      await assertMediaDeletable(Number(id), req.payload, req.user)
    }],
    afterChange: [({ doc }) => { try { revalidateTag('catalog', { expire: 0 }) } catch {} return doc }],
    afterDelete: [() => { try { revalidateTag('catalog', { expire: 0 }) } catch {} }],
  },
  fields: [
    {
      name: 'alt',
      label: '图片或文件名称',
      type: 'text',
      required: true,
      admin: {
        placeholder: '例如：FD-F-Pro 痕量物质取证一体机正面图',
        description: '起一个好认的中文名字，方便以后在图库里一眼找到它。',
      },
    },
    {
      name: 'rights',
      label: '素材来源说明（已自动填好）',
      type: 'textarea',
      required: true,
      defaultValue: '公司自有或已确认可用于官网展示的素材',
      access: { read: ({ req }) => Boolean(req.user) },
      admin: { description: '系统已自动填好常规说明，平时直接点保存即可；如果图片来自外部合作方，可在这里简单备注一句（仅内部可见）。' },
    },
    {
      name: 'sourceUrl',
      label: '原图出处网址（选填）',
      type: 'text',
      admin: { description: '平时留空即可。' },
    },
    { type: 'ui', name: 'archiveSizes', admin: { position: 'sidebar', components: { Field: '/cms/MediaSizes#MediaSizes' } } },
    { name: 'originalArchive', type: 'text', admin: { hidden: true, description: 'archived 表示原件已受控存档；unavailable 表示旧素材或客户端直传，没有原件。' }, access: { read: ({ req }) => Boolean(req.user) } },
    { name: 'originalPath', type: 'text', admin: { hidden: true }, access: { read: ({ req }) => Boolean(req.user) } },
    { name: 'originalSha256', type: 'text', admin: { hidden: true }, access: { read: ({ req }) => Boolean(req.user) } },
    { name: 'originalBytes', type: 'number', admin: { hidden: true }, access: { read: ({ req }) => Boolean(req.user) } },
  ],
}

export const Solutions = content(
  'solutions',
  '解决方案',
  '解决方案',
  [
    {
      name: 'groupSlug',
      label: '所属方案分组',
      type: 'select',
      required: true,
      defaultValue: 'ocean',
      options: [
        { label: '海洋监测与观测', value: 'ocean' },
        { label: '海水养殖监测', value: 'aquaculture' },
        { label: '地表水监测', value: 'surface-water' },
        { label: '地下水水质安全监控', value: 'groundwater' },
        { label: '餐饮智慧管理', value: 'catering' },
        { label: '食品安全智能管理', value: 'food-safety' },
      ],
      admin: { description: '官网解决方案列表按这个分组展示。' },
    },
    {
      type: 'row',
      fields: [
        { name: 'subtitle', label: '副标题 / 定位一句话', type: 'text', admin: { width: '50%', placeholder: '例如：面向基层执法的全流程快检与留痕方案' } },
        { name: 'audience', label: '主要面向哪些客户', type: 'text', admin: { width: '50%', placeholder: '例如：市场监管部门、农业农村局、检测机构' } },
      ],
    },
    namedItems('painPoints', '解决哪些痛点', '一条痛点', '例如：现场送检周期长、取证不规范'),
    namedItems('benefits', '我们的核心能力', '一项能力', '例如：现场快检与数据自动上传一体化'),
    namedItems('steps', '实施步骤', '一个步骤', '例如：现场采样 → 快速初筛 → 自动出报告'),
    {
      name: 'sections',
      label: '方案详细介绍段落',
      type: 'array',
      labels: { singular: '一段正文', plural: '方案详细介绍段落' },
      admin: {
        initCollapsed: true,
        components: { RowLabel: '/cms/ArrayRowLabels#SectionRowLabel' },
        description: '可按需拆成多段来写，点开某一段即可编辑。',
      },
      fields: blockFields,
    },
    {
      name: 'contentHtml',
      label: '方案正文（官网原站排版）',
      type: 'textarea',
      admin: { rows: 16, description: '保留原站段落、图片与表格排版；保存并发布后显示在方案详情页。' },
    },
    mediaGallery('gallery', '方案图集（选填）', '一张方案图片'),
  ],
  ['title', 'sortOrder', '_status', 'updatedAt'],
  {
    extraAdvancedFields: [
      {
        name: 'icon',
        label: '行业图标代码（通常无需修改）',
        type: 'text',
        admin: { description: '控制首页卡片上的小图标样式，一般保持原样即可。' },
      },
    ],
  },
)

export const Products = content(
  'products',
  '产品',
  '产品管理',
  [
    { type: 'ui', name: 'localeTabs', admin: { components: { Field: '/cms/ProductLocaleTabs#ProductLocaleTabs' } } },

    { type: 'ui', name: 'coverPreview', admin: { position: 'sidebar', components: { Field: '/cms/ProductCoverPreview#ProductCoverPreview' } } },
    {
      type: 'row',
      fields: [
        {
          name: 'model',
          label: '产品型号',
          type: 'text',
          admin: { width: '34%', placeholder: '例如：FD-F-Pro（没有正式型号可留空）' },
        },
        {
          name: 'category',
          label: '所属分类',
          type: 'select',
          required: true,
          admin: { width: '38%' },
          options: [
            { label: '走航海洋生态监测仪', value: 'walk' },
            { label: '原位海洋监测装备', value: 'in-situ' },
            { label: '海水养殖监测仪器', value: 'aquaculture' },
            { label: '入海口在线监测仪', value: 'estuary' },
            { label: '食品安全检测仪器', value: 'food-safety' },
          ],
        },
        {
          name: 'productKind',
          label: '产品类型',
          type: 'select',
          admin: { width: '28%', description: '留空时按分类推断（服务与软件平台除外默认为硬件）。软件平台不展示型号与版本。' },
          options: [{ label: '硬件设备', value: 'hardware' }, { label: '软件平台', value: 'software' }, { label: '服务', value: 'service' }],
        },
        {
          name: 'deployment',
          label: '部署方式（软件填写）',
          type: 'text',
          admin: { width: '34%', placeholder: '例如：云端 + 移动端；本地化部署' },
        },
        {
          name: 'softwareVersion',
          label: '软件版本（有正式版本号才填）',
          type: 'text',
          admin: { width: '48%', placeholder: '例如：V2.3.1；没有正式版本号就留空' },
        },
        {
          name: 'availability',
          label: '销售状态',
          type: 'select',
          defaultValue: 'consult',
          admin: { width: '28%' },
          options: [{ label: '咨询选型', value: 'consult' }, { label: '正常在售', value: 'available' }, { label: '支持定制', value: 'custom' }, { label: '已停产/停售', value: 'discontinued' }],
        },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'price', label: '价格说明（选填）', type: 'text', admin: { width: '34%', placeholder: '例如：￥59800元/套' } },
        {
          name: 'subcategory',
          label: '食品安全仪器所属系列',
          type: 'select',
          admin: {
            width: '66%',
            condition: (_, siblingData) => siblingData?.category === 'food-safety',
            description: '仅在「食品安全检测仪器」分类下填写，用于列表筛选。',
          },
          options: [
            { label: '行业专业定制系列', value: '行业专业定制系列' },
            { label: '油类质量监测系列', value: '油类质量监测系列' },
            { label: '粮食质量检测系列', value: '粮食质量检测系列' },
            { label: '农产品/水产品质量安全', value: '农产品/水产品质量安全' },
          ],
        },
      ],
    },
    { name: 'solutions', label: '适用的行业方案', type: 'relationship', relationTo: 'solutions', hasMany: true, admin: { description: '勾选该产品对应的行业方案后，客户按行业筛选时就能找到它。' } },
    { name: 'introHtml', label: '产品简介正文', type: 'textarea', admin: { rows: 7, description: '产品详情页顶部的产品简介，可使用 HTML 保留原站排版。' } },
    { name: 'principle', label: '检测原理（选填）', type: 'text', admin: { placeholder: '例如：拉曼光谱法、分光光度法 + 胶体金免疫层析' } },
    namedItems('features', '产品亮点', '一条亮点', '例如：手提箱式一体化设计，适合户外应急快检'),
    namedItems('applications', '典型应用场景', '一个场景', '例如：饮用水源地监测、近岸海域生态预警'),
    {
      name: 'parameters',
      label: '技术参数表',
      type: 'array',
      labels: { singular: '一项参数', plural: '技术参数表' },
      admin: {
        initCollapsed: true,
        components: { RowLabel: '/cms/ArrayRowLabels#ParamRowLabel' },
        description: '展示在产品详情页的技术参数表和产品对比页里。点开某一项即可修改，点下方按钮新增参数。',
      },
      fields: [
        { name: 'label', label: '参数名称', type: 'text', required: true, admin: { placeholder: '例如：检测通道、供电方式、整机重量' } },
        { name: 'value', label: '参数数值（建议带上单位）', type: 'text', required: true, admin: { placeholder: '例如：12 通道独立检测；续航 ≥ 6 小时', description: '中英共用同一个数值；英文只翻译名称与单位说明，不重复填数值。' } },
        { name: 'labelEn', label: '英文参数名称（选填）', type: 'text', admin: { components: { Field: '/cms/EnglishReference#EnglishReference' } } },
        { name: 'valueEn', label: '英文数值说明（选填）', type: 'text', admin: { components: { Field: '/cms/EnglishReference#EnglishReference' } } },
      ],
    },
    {
      name: 'sections',
      label: '更多详细说明（选填）',
      type: 'array',
      labels: { singular: '一段说明', plural: '更多详细说明' },
      admin: {
        initCollapsed: true,
        components: { RowLabel: '/cms/ArrayRowLabels#SectionRowLabel' },
        description: '展示在详情页的「完整产品说明」折叠区里。点开某一段即可修改。',
      },
      fields: blockFields,
    },
    {
      name: 'contentHtml',
      label: '产品详情正文（官网原站排版）',
      type: 'textarea',
      admin: { rows: 18, description: '产品详情页主体内容；保留原站的段落、参数表、证书与图片。' },
    },
    mediaGallery('gallery', '产品图集（选填）', '一张产品图片'),
  ],
  ['title', 'image', 'model', '_status', 'updatedAt'],
  { listView: '/cms/ProductListView#ProductListView' },
)

export const Cases = content(
  'cases',
  '应用案例',
  '应用案例',
  [
    {
      type: 'row',
      fields: [
        {
          name: 'groupSlug',
          label: '案例分组',
          type: 'select',
          required: true,
          defaultValue: 'ocean',
          options: [
            { label: '海洋生态与防灾减灾', value: 'ocean' },
            { label: '海水养殖监测', value: 'aquaculture' },
            { label: '水生态环境监测', value: 'water' },
            { label: '餐饮智慧管理', value: 'catering' },
            { label: '食品安全智能管理', value: 'food-safety' },
          ],
          admin: { width: '50%' },
        },
        { name: 'date', label: '案例日期（页面展示用）', type: 'text', admin: { width: '50%', placeholder: '例如：2026-01-01' } },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'kind', label: '案例类型', type: 'select', defaultValue: 'application', options: [{ label: '落地项目案例', value: 'application' }, { label: '科研合作研究', value: 'research' }], admin: { width: '50%' } },
        { name: 'location', label: '所在省市（选填）', type: 'text', admin: { width: '50%', placeholder: '例如：福建省厦门市' } },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'solutions', label: '关联的行业方案', type: 'relationship', relationTo: 'solutions', hasMany: true, admin: { width: '50%' } },
        { name: 'products', label: '用到的产品（选填）', type: 'relationship', relationTo: 'products', hasMany: true, admin: { width: '50%' } },
      ],
    },
    {
      name: 'sections',
      label: '案例正文段落',
      type: 'array',
      labels: { singular: '一段正文', plural: '案例正文段落' },
      admin: {
        initCollapsed: true,
        components: { RowLabel: '/cms/ArrayRowLabels#SectionRowLabel' },
        description: '建议按「项目背景 → 实施方案 → 现场成效」分几段来写。',
      },
      fields: blockFields,
    },
    {
      name: 'contentHtml',
      label: '案例正文（官网原站排版）',
      type: 'textarea',
      admin: { rows: 16, description: '保留原站案例文字、图片和表格；可在此继续编辑或改写。' },
    },
    {
      name: 'gallery',
      label: '现场实拍图集（选填）',
      type: 'array',
      labels: { singular: '一张现场照片', plural: '现场实拍图集' },
      admin: {
        initCollapsed: true,
        components: { RowLabel: '/cms/ArrayRowLabels#GalleryRowLabel' },
        description: '可选：补充现场交付或培训照片，会按顺序展示在案例正文下方。',
      },
      fields: [
        { name: 'image', label: '上传照片', type: 'upload', relationTo: 'media', filterOptions: { mimeType: { in: ['image/jpeg', 'image/png', 'image/webp'] } } },
        { name: 'caption', label: '照片说明文字（选填）', type: 'text', admin: { placeholder: '例如：执法人员现场操作演示' } },
        { name: 'imagePath', label: '历史图片路径（系统沿用，平时留空）', type: 'text', validate: validateImportedImagePath, admin: { description: '新增照片请直接用上方「上传照片」，这里不用填。' } },
      ],
    },
    {
      name: 'authorization',
      label: '案例公开范围与授权依据（仅内部可见）',
      type: 'textarea',
      required: true,

      access: { read: ({ req }) => Boolean(req.user) },
      admin: { description: '请核实文字、客户名称和照片各自的授权范围。' },
    },
  ],
  ['title', 'kind', 'location', '_status', 'updatedAt'],
)

export const Articles = content(
  'articles',
  '新闻动态',
  '新闻动态',
  [
    { type: 'ui', name: 'publishedPreview', admin: { position: 'sidebar', components: { Field: '/cms/PublishedVersionPreview#PublishedVersionPreview' } } },
    {
      type: 'row',
      fields: [
        {
          name: 'category',
          label: '文章分类',
          type: 'select',
          defaultValue: 'company',
          options: [{ label: '公司动态', value: 'company' }, { label: '技术洞察', value: 'technology' }, { label: '行业观察', value: 'industry' }],
          required: true,
          admin: { width: '50%' },
        },
        { name: 'publishedDate', label: '文章显示日期', type: 'date', defaultValue: () => new Date().toISOString(), required: true, admin: { width: '50%' } },
      ],
    },
    { name: 'solutions', label: '关联的行业方案（选填）', type: 'relationship', relationTo: 'solutions', hasMany: true },
    {
      name: 'sections',
      label: '文章正文',
      type: 'array',
      labels: { singular: '一段正文', plural: '文章正文' },
      admin: {
        components: { RowLabel: '/cms/ArrayRowLabels#SectionRowLabel' },
        description: '点下方按钮逐段添加正文；每段都可以加一个小标题，也可以不加小标题直接写正文。',
      },
      fields: blockFields,
    },
    {
      name: 'contentHtml',
      label: '文章正文（官网原站排版）',
      type: 'textarea',
      admin: { rows: 16, description: '保留原站新闻正文与配图；可在此继续编辑或改写。' },
    },
  ],
  ['title', 'category', 'publishedDate', '_status'],
)

export const Resources = content(
  'resources',
  '资料文件',
  '资料下载',
  [
    {
      name: 'file',
      label: '上传供客户下载的文件（如产品彩页 PDF）',
      type: 'upload',
      relationTo: 'media',
      admin: { description: '点「创建新条目」从电脑上传 PDF 或说明文件，或点「从现有中选择」选用已传文件。' },
    },
    {
      name: 'fileUrl',
      label: '外部 / 静态文件地址',
      type: 'text',
      admin: { placeholder: '/spaq/materials/xxx.docx', description: '已放在网站 public 目录的历史资料文件，或无需上传到图库的外部文件地址。' },
    },
    { name: 'fileLabel', label: '下载按钮文字（选填）', type: 'text', admin: { placeholder: '资料下载' } },
    { name: 'fileSize', label: '文件大小说明（选填）', type: 'text', admin: { placeholder: '例如：27.5 MB' } },
    mediaGallery('images', '资料附图（选填）', '一张资料图片'),
    {
      type: 'row',
      fields: [
        { name: 'versionLabel', label: '文件版本说明（选填）', type: 'text', admin: { width: '35%', placeholder: '例如：2026版彩页 PDF' } },
        { name: 'products', label: '关联哪些产品（选填）', type: 'relationship', relationTo: 'products', hasMany: true, admin: { width: '65%', description: '选了对应产品后，该文件也会自动出现在对应产品详情页的「资料下载」栏里。' } },
      ],
    },
  ],
  ['title', 'versionLabel', '_status', 'updatedAt'],
  {
    hideCover: true,
    description: '在这里上传给客户下载的产品彩页、规格书或使用手册。填好资料名称、上传文件并点右上角「发布到官网」，客户就能在官网「服务与资料」及对应产品页下载。',
  },
)

export const Inquiries: CollectionConfig = {
  slug: 'inquiries',
  labels: { singular: '客户留言', plural: '客户咨询' },
  admin: {
    useAsTitle: 'reference',
    group: '客户留言',
    hideAPIURL: true,
    defaultColumns: ['reference', 'name', 'mode', 'status', 'followUpAt', 'createdAt'],
    components: { views: { list: { Component: '/cms/SafeListView#SafeListView' } } },
    description: '客户在官网「联系我们」提交的留言都会保存在这里。左侧是客户填写的原话（防止误改）；联系完客户后，在右侧把状态改成「处理中」或「已完成」并记几句备注即可。',
  },
  access: { read: isStaff, create: () => false, update: isStaff, delete: isAdmin },
  hooks: {
    beforeChange: [({ data, originalDoc }) => {
      // Only the queue workers may mark delivery. Omitted or equivalent dates keep their receipt.
      delete data.reminderSentAt
      // Attempt counters, leases and tokens are worker-owned; ignore any form value.
      delete data.reminderAttempts
      delete data.reminderNextAttemptAt
      delete data.reminderLeaseUntil
      delete data.reminderToken
      delete data.notificationLeaseUntil
      delete data.notificationToken
      delete data.notificationNextAttemptAt
      if (originalDoc && data.followUpAt !== undefined) {
        const previous = originalDoc.followUpAt ? Date.parse(originalDoc.followUpAt) : null
        const next = data.followUpAt ? Date.parse(data.followUpAt) : null
        if (previous !== next) {
          // A new plan starts a fresh reminder budget and must not inherit a stale claim.
          Object.assign(data, {
            reminderSentAt: null, reminderAttempts: 0, reminderNextAttemptAt: null,
            reminderLeaseUntil: null, reminderToken: null,
          })
        }
      }
      // 首次离开“待跟进”时记录首次跟进时间；之后不覆盖，便于统计平均首次跟进时长。
      if (data.status && data.status !== 'new' && !data.firstContactedAt && !originalDoc?.firstContactedAt) {
        data.firstContactedAt = new Date().toISOString()
      }
      return data
    }],
    afterChange: [async ({ doc, previousDoc, operation, req, context }) => {
      if (context?.seed) return doc
      const statusChanged = doc.status !== previousDoc?.status || doc.owner !== previousDoc?.owner
      const followChanged = doc.followUpAt !== previousDoc?.followUpAt || doc.outcome !== previousDoc?.outcome
      if (operation === 'create' || statusChanged || followChanged) {
        const statusText = STATUS_CN[doc.status || 'new'] || doc.status || '待跟进'
        const detail = followChanged
          ? `；下次跟进：${doc.followUpAt ? String(doc.followUpAt).slice(0, 10) : '未设置'}；结果：${OUTCOME_CN[doc.outcome || ''] || '未填写'}`
          : ''
        await writeAuditLog(req.payload, req, {
          action: 'update',
          collection: 'inquiries',
          documentId: doc.id,
          label: doc.reference,
          summary: `${operation === 'create' ? '收到新客户咨询' : followChanged && !statusChanged ? '更新咨询跟进安排' : '更新咨询跟进'}（进度：${statusText}${detail}）`,
        })
      }
      return doc
    }],
  },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'reference', label: '留言编号', type: 'text', unique: true, required: true, admin: { width: '50%', readOnly: true } },
        {
          name: 'intent',
          label: '咨询方向',
          type: 'select',
          required: true,
          options: [
            { label: '解决方案选型', value: 'solution' },
            { label: '产品咨询与选型', value: 'product' },
            { label: '技术服务与支持', value: 'support' },
          ],
          admin: {
            width: '50%',
            readOnly: true,
            components: { Cell: '/cms/StatusBadge#InquiryIntentCell' },
          },
        },
      ],
    },
    { name: 'requestId', type: 'text', unique: true, required: true, admin: { hidden: true } },
    {
      name: 'mode', label: '咨询入口', type: 'select', required: true, defaultValue: 'general', index: true,
      options: [
        { label: '一般咨询（旧版表单）', value: 'general' },
        { label: '预约演示', value: 'demo' },
        { label: '获取报价', value: 'quote' },
        { label: '已有设备接入', value: 'device' },
        { label: '场景方案', value: 'plan' },
      ],
      admin: { readOnly: true, description: '客户从哪个入口提交；旧数据统一显示为“一般咨询”。' },
    },
    { name: 'selectorBrief', label: '校园选型沟通单', type: 'textarea', admin: { readOnly: true }, access: { update: () => false } },
    { name: 'selectorDigest', type: 'text', admin: { hidden: true }, access: { read: () => false, update: () => false } },
    { name: 'summary', label: '系统摘要（自动生成）', type: 'text', admin: { readOnly: true, description: '由入口、对象与场景拼成，方便快速分流；不是客户原话。' } },
    {
      type: 'row',
      fields: [
        { name: 'name', label: '客户姓名', type: 'text', admin: { width: '50%', readOnly: true, description: '已有设备/场景方案入口允许客户不填。' } },
        { name: 'contact', label: '电话或邮箱', type: 'text', required: true, admin: { width: '50%', readOnly: true } },
      ],
    },
    { name: 'scenario', label: '使用场景', type: 'text', admin: { readOnly: true } },
    { name: 'deviceNote', label: '现有设备/平台情况', type: 'textarea', admin: { readOnly: true, description: '客户填写；可能写明“不清楚型号”。' } },
    {
      type: 'row',
      fields: [
        { name: 'organization', label: '客户单位', type: 'text', admin: { width: '50%', readOnly: true } },
        { name: 'subject', label: '咨询的产品或方案', type: 'text', admin: { width: '50%', readOnly: true } },
      ],
    },
    { name: 'message', label: '客户原话（未改写）', type: 'textarea', admin: { readOnly: true, description: '客户自己写的补充说明；明确入口允许留空，不要用系统摘要冒充原话。' } },
    { name: 'sourcePage', label: '客户从哪个页面点进来的', type: 'text', admin: { readOnly: true } },
    {
      name: 'status',
      label: '跟进进度',
      type: 'select',
      defaultValue: 'new',
      options: [
        { label: '待跟进', value: 'new' },
        { label: '跟进中', value: 'working' },
        { label: '已完成', value: 'done' },
      ],
      admin: {
        position: 'sidebar',
        components: { Cell: '/cms/StatusBadge#InquiryStatusCell' },
        description: '打完电话或回完邮件后，记得把这里更新一下，方便同事接力。',
      },
    },
    { name: 'followUpAt', label: '下次跟进时间', type: 'date', admin: { position: 'sidebar', date: { pickerAppearance: 'dayAndTime' }, description: '到期未完成会进入“待回访”视图；完成或无效留言不再提醒。' } },
    {
      name: 'outcome', label: '处理结果', type: 'select', admin: { position: 'sidebar', description: '回访后填写，供同事接力判断。' },
      options: [
        { label: '未填写', value: '' },
        { label: '已联系待决策', value: 'contacted' },
        { label: '已报价', value: 'quoted' },
        { label: '已成交', value: 'won' },
        { label: '暂缓', value: 'deferred' },
        { label: '未成交', value: 'lost' },
        { label: '无效留言', value: 'invalid' },
      ],
    },
    { name: 'firstContactedAt', label: '首次跟进时间', type: 'date', admin: { readOnly: true, position: 'sidebar', condition: data => Boolean(data?.firstContactedAt) } },
    { name: 'reminderSentAt', label: '回访提醒发送时间', type: 'date', admin: { hidden: true } },
    // Delivery bookkeeping is owned by the queue workers, never by the form.
    { name: 'reminderAttempts', type: 'number', defaultValue: 0, admin: { hidden: true } },
    { name: 'reminderNextAttemptAt', type: 'date', admin: { hidden: true } },
    { name: 'reminderLeaseUntil', type: 'date', admin: { hidden: true } },
    { name: 'reminderToken', type: 'text', admin: { hidden: true } },
    { name: 'notificationLeaseUntil', type: 'date', admin: { hidden: true } },
    { name: 'notificationToken', type: 'text', admin: { hidden: true } },
    { name: 'notificationNextAttemptAt', type: 'date', admin: { hidden: true } },
    { name: 'owner', label: '哪位同事在跟进', type: 'relationship', relationTo: 'users', admin: { position: 'sidebar' } },
    { name: 'notes', label: '内部跟进备注', type: 'textarea', admin: { position: 'sidebar', placeholder: '例如：已加微信，明天发 FD-F-Pro 彩页和报价', description: '随便记，仅公司内部同事可见，客户看不到。' } },
    {
      type: 'collapsible',
      label: '系统提醒记录（平时不用看）',
      admin: { initCollapsed: true },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'notificationStatus',
              label: '消息推送状态',
              type: 'select',
              defaultValue: 'pending',
              options: [
                { label: '待发送', value: 'pending' },
                { label: '已发送', value: 'sent' },
                { label: '未开启推送', value: 'disabled' },
                { label: '发送失败', value: 'failed' },
              ],
              admin: { width: '34%', readOnly: true, description: '就算外部推送失败，这条留言也已经安全存进后台了，正常回访客户即可。' },
            },
            { name: 'notificationAttempts', label: '重试次数', type: 'number', defaultValue: 0, admin: { width: '33%', readOnly: true } },
            { name: 'consentAt', label: '客户勾选同意隐私时间', type: 'date', required: true, admin: { width: '33%', readOnly: true } },
          ],
        },
      ],
    },
    { name: 'ipHash', type: 'text', index: true, admin: { hidden: true } },
    { name: 'lead', label: '已转成的客户跟进单', type: 'relationship', relationTo: 'leads', admin: { position: 'sidebar', readOnly: true, condition: data => Boolean(data?.lead) } },
    { name: 'convertedAt', label: '转单时间', type: 'date', admin: { position: 'sidebar', readOnly: true, condition: data => Boolean(data?.convertedAt) } },
    { name: 'convertToLead', label: '进阶跟进（选做）', type: 'ui', admin: { position: 'sidebar', components: { Field: '/cms/ConvertToLead#ConvertToLead' } } },
  ],
}

export const HomeHighlights = content(
  'home-highlights',
  '首页轮播',
  '首页轮播',
  [
    {
      name: 'linkType',
      label: '点击后去哪里',
      type: 'select',
      required: true,
      defaultValue: 'custom',
      options: [
        { label: '某个解决方案', value: 'solution' },
        { label: '某个产品', value: 'product' },
        { label: '自定义链接', value: 'custom' },
      ],
      admin: { description: '优先选择方案或产品，编辑不需要手写链接。' },
    },
    { name: 'solution', label: '关联解决方案', type: 'relationship', relationTo: 'solutions', admin: { condition: (_, siblingData) => siblingData?.linkType === 'solution' } },
    { name: 'product', label: '关联产品', type: 'relationship', relationTo: 'products', admin: {
      condition: (_, data) => data?.linkType === 'product',
      description: '选择点击后要打开的已发布产品。',
    } },
    { name: 'customHref', label: '自定义链接', type: 'text', admin: { condition: (_, siblingData) => siblingData?.linkType === 'custom', description: '仅用于固定专题等没有对应 CMS 条目的页面。' } },
    { name: 'imageAlt', label: '图片说明', type: 'text', required: true, admin: { description: '给看不到图片的访客和搜索引擎使用；发布前必填。' } },
    {
      name: 'mobileImage',
      label: '移动端轮播图（选填）',
      type: 'upload',
      relationTo: 'media',
      filterOptions: { mimeType: { in: ['image/jpeg', 'image/png', 'image/webp'] } },
      admin: { description: '手机端会优先显示这张图；不上传则沿用桌面端图片。' },
    },
    {
      name: 'mobileImagePath',
      label: '移动端历史图片路径（系统沿用）',
      type: 'text',
      validate: validateImportedImagePath,
      admin: { description: '旧站移动端图片地址，平时不用填写；换图请用上面的移动端轮播图。' },
    },
    { type: 'ui', name: 'slidePreview', admin: { components: { Field: '/cms/HomeSlidePreview#HomeSlidePreview' } } },
  ],
  ['title', 'linkType', '_status', 'sortOrder', 'updatedAt'],
  { description: '首次发布前沿用默认轮播。发布后按展示顺序排列，数字小的排在前面。' },
)
