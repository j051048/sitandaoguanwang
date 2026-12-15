import type { Field, GlobalConfig } from 'payload'
import { revalidatePath, revalidateTag } from 'next/cache'
import { isAdmin } from './access'
import { validateImportedImagePath } from '@/lib/content-image'

const group = '页面内容'
const iconOptions = [
  { label: '实验（Flask）', value: 'flask' },
  { label: '流程（Workflow）', value: 'workflow' },
  { label: '定位（Map pin）', value: 'map-pin' },
]

const text = (name: string, label: string, width = '50%'): Field => ({
  name, label, type: 'text', admin: { width },
})

const area = (name: string, label: string, width = '100%', rows = 4): Field => ({
  name, label, type: 'textarea', admin: { width, rows },
})

const row = (...fields: Field[]): Field => ({ type: 'row', fields })

function imagePair(name: string, pathName: string, label: string): Field {
  return {
    type: 'row',
    fields: [
      {
        name,
        label: `${label}（上传）`,
        type: 'upload',
        relationTo: 'media',
        filterOptions: { mimeType: { in: ['image/jpeg', 'image/png', 'image/webp'] } },
        admin: { width: '50%', description: '上传后优先使用此图片。' },
      },
      {
        name: pathName,
        label: `${label}路径（历史/备用）`,
        type: 'text',
        validate: validateImportedImagePath,
        admin: { width: '50%', description: '例如 /spaq/brand/hero-buoy.webp。上传新图后这里可不改。' },
      },
    ],
  }
}

function paragraphs(name: string, label: string): Field {
  return {
    name,
    label,
    type: 'array',
    labels: { singular: '段落', plural: label },
    admin: {
      initCollapsed: true,
      components: { RowLabel: '/cms/ArrayRowLabels#TextItemRowLabel' },
      description: '每一条显示为一个独立段落。',
    },
    fields: [{ name: 'text', label: '段落文字', type: 'textarea', required: true }],
  }
}

function legalSections(name: string, label: string): Field {
  return {
    name,
    label,
    type: 'array',
    labels: { singular: '章节', plural: label },
    admin: {
      initCollapsed: true,
      components: { RowLabel: '/cms/ArrayRowLabels#SectionRowLabel' },
      description: '每个章节之间会自动排版；正文中的空行会拆成多个自然段。',
    },
    fields: [
      { name: 'heading', label: '章节标题', type: 'text', required: true },
      { name: 'text', label: '章节正文', type: 'textarea', required: true, admin: { rows: 5, description: '段落之间空一行。' } },
    ],
  }
}

const afterPageChange = [
  ({ doc }: { doc: unknown }) => {
    try {
      revalidateTag('site-pages', { expire: 0 })
      revalidatePath('/', 'layout')
    } catch {
      // Local API writes run outside a Next request (seed/import scripts).
    }
    return doc
  },
]

const common = {
  admin: { group, description: '修改后点右上角「保存」，公开页会在下一次请求更新。' },
  access: { read: () => true, update: isAdmin },
  hooks: { afterChange: afterPageChange },
} as const

const homePage: GlobalConfig = {
  slug: 'home-page',
  label: '首页内容',
  admin: { ...common.admin, hideAPIURL: true },
  access: common.access,
  hooks: common.hooks,
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: '首页横幅',
          fields: [
            imagePair('heroImage', 'heroImagePath', '横幅主图'),
            row(text('heroImageAltZh', '图片替代文字（中文）'), text('heroImageAltEn', '图片替代文字（英文）')),
            row(text('heroTrustZh', '顶部信任标记（中文）'), text('heroTrustEn', '顶部信任标记（英文）')),
            row(area('heroTitleZh', '主标题（中文，可换行）', '50%', 3), area('heroTitleEn', '主标题（英文，可换行）', '50%', 3)),
            row(area('heroDescriptionZh', '副标题（中文）', '50%', 3), area('heroDescriptionEn', '副标题（英文）', '50%', 3)),
            row(text('heroPrimaryLabelZh', '主按钮文字（中文）', '33%'), text('heroPrimaryLabelEn', '主按钮文字（英文）', '33%'), text('heroPrimaryHref', '主按钮链接', '34%')),
            row(text('heroSecondaryLabelZh', '次按钮文字（中文）', '33%'), text('heroSecondaryLabelEn', '次按钮文字（英文）', '33%'), text('heroSecondaryHref', '次按钮链接', '34%')),
            row(text('heroSpotlightLabelZh', '专题标签（中文）', '33%'), text('heroSpotlightLabelEn', '专题标签（英文）', '33%'), text('heroSpotlightHref', '专题链接', '34%')),
            row(text('heroSpotlightTextZh', '专题文字（中文）'), text('heroSpotlightTextEn', '专题文字（英文）')),
            row(text('seoTitle', 'SEO 标题'), area('seoDescription', 'SEO 描述', '100%', 2)),
          ],
        },
        {
          label: '核心能力',
          fields: [
            row(text('capabilitiesTitleZh', '版块标题（中文）'), text('capabilitiesTitleEn', '版块标题（英文）')),
            row(area('capabilitiesIntroZh', '版块简介（中文）', '50%', 3), area('capabilitiesIntroEn', '版块简介（英文）', '50%', 3)),
            {
              name: 'milestones',
              label: '发展节点',
              type: 'array',
              labels: { singular: '节点', plural: '发展节点' },
              fields: [
                row(text('year', '年份', '20%'), text('titleZh', '标题（中文）', '40%'), text('titleEn', '标题（英文）', '40%')),
                row(text('detailZh', '说明（中文）', '50%'), text('detailEn', '说明（英文）', '50%')),
              ],
            },
            {
              name: 'strengths',
              label: '能力数字',
              type: 'array',
              labels: { singular: '数字', plural: '能力数字' },
              fields: [
                row(text('valueZh', '数字/关键词（中文）', '25%'), text('valueEn', '数字/关键词（英文）', '25%'), text('titleZh', '说明标签（中文）', '25%'), text('titleEn', '说明标签（英文）', '25%')),
                row(text('detailZh', '详细说明（中文）', '50%'), text('detailEn', '详细说明（英文）', '50%')),
              ],
            },
          ],
        },
        {
          label: '产品、案例与列表',
          fields: [
            row(text('applicationsTitleZh', '推荐区标题（中文）'), text('applicationsTitleEn', '推荐区标题（英文）')),
            row(text('applicationsBrowseHeadingZh', '应用导航标题（中文）'), text('applicationsBrowseHeadingEn', '应用导航标题（英文）')),
            row(text('applicationsEmptyZh', '推荐区为空提示（中文）'), text('applicationsEmptyEn', '推荐区为空提示（英文）')),
            row(text('productsTitleZh', '产品版块标题（中文）'), text('productsTitleEn', '产品版块标题（英文）')),
            row(text('productsLinkZh', '产品版块链接文字（中文）'), text('productsLinkEn', '产品版块链接文字（英文）')),
            row(text('casesTitleZh', '案例版块标题（中文）'), text('casesTitleEn', '案例版块标题（英文）')),
            row(text('casesLinkZh', '案例版块链接文字（中文）'), text('casesLinkEn', '案例版块链接文字（英文）')),
            {
              name: 'featuredCases',
              label: '首页展示案例',
              type: 'relationship',
              relationTo: 'cases',
              hasMany: true,
              admin: { description: '按选择顺序展示；不选时首页不显示案例。' },
            },
          ],
        },
        {
          label: '关于与联系',
          fields: [
            row(text('aboutTitleZh', '关于版块标题（中文）'), text('aboutTitleEn', '关于版块标题（英文）')),
            imagePair('aboutImage', 'aboutImagePath', '关于版块图片'),
            row(text('aboutImageAltZh', '关于图片替代文字（中文）'), text('aboutImageAltEn', '关于图片替代文字（英文）')),
            row(area('aboutCopyZh', '关于版块简介（中文）', '50%', 3), area('aboutCopyEn', '关于版块简介（英文）', '50%', 3)),
            {
              name: 'credentials',
              label: '资质要点',
              type: 'array',
              labels: { singular: '要点', plural: '资质要点' },
              fields: [row(text('textZh', '要点（中文）', '50%'), text('textEn', '要点（英文）', '50%'))],
            },
            row(text('credentialsLinkZh', '资质链接文字（中文）'), text('credentialsLinkEn', '资质链接文字（英文）')),
            row(text('companyLinkZh', '公司链接文字（中文）'), text('companyLinkEn', '公司链接文字（英文）')),
            imagePair('qrImage', 'qrImagePath', '微信公众号二维码'),
            row(text('qrTitleZh', '二维码标题（中文）'), text('qrTitleEn', '二维码标题（英文）')),
            row(text('qrNoteZh', '二维码说明（中文）'), text('qrNoteEn', '二维码说明（英文）')),
            row(text('contactTitleZh', '底部行动区标题（中文）'), text('contactTitleEn', '底部行动区标题（英文）')),
            row(area('contactDescriptionZh', '底部行动区说明（中文）', '50%', 2), area('contactDescriptionEn', '底部行动区说明（英文）', '50%', 2)),
            row(text('contactButtonZh', '底部按钮文字（中文）'), text('contactButtonEn', '底部按钮文字（英文）')),
            text('contactHref', '底部按钮链接', '100%'),
            row(text('internationalTitle', '英文站国际咨询标题'), area('internationalText', '英文站国际咨询说明', '100%', 2)),
          ],
        },
      ],
    },
  ],
}

const aboutPage: GlobalConfig = {
  slug: 'about-page',
  label: '关于我们页面',
  admin: { ...common.admin, hideAPIURL: true },
  access: common.access,
  hooks: common.hooks,
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: '公司简介',
          fields: [
            imagePair('profileImage', 'profileImagePath', '公司简介配图'),
            row(text('profileImageAltZh', '配图替代文字（中文）'), text('profileImageAltEn', '配图替代文字（英文）')),
            row(text('profileHeadingZh', '简介标题（中文）'), text('profileHeadingEn', '简介标题（英文）')),
            paragraphs('profileZh', '公司简介（中文）'),
            paragraphs('profileEn', '公司简介（英文）'),
          ],
        },
        {
          label: '核心业务',
          fields: [
            row(text('coreTitleZh', '标题（中文）'), text('coreTitleEn', '标题（英文）')),
            row(area('coreDescriptionZh', '说明（中文）', '50%', 2), area('coreDescriptionEn', '说明（英文）', '50%', 2)),
            {
              name: 'capabilities',
              label: '业务方向',
              type: 'array',
              labels: { singular: '业务方向', plural: '业务方向' },
              fields: [
                row(text('titleZh', '标题（中文）'), text('titleEn', '标题（英文）')),
                area('text', '说明'),
                row(text('href', '链接', '34%'), text('linkZh', '链接文字（中文）', '33%'), text('linkEn', '链接文字（英文）', '33%')),
              ],
            },
          ],
        },
        {
          label: '文化与历程',
          fields: [
            row(text('cultureTitleZh', '文化标题（中文）'), text('cultureTitleEn', '文化标题（英文）')),
            row(area('cultureDescriptionZh', '文化说明（中文）', '50%', 2), area('cultureDescriptionEn', '文化说明（英文）', '50%', 2)),
            {
              name: 'culture',
              label: '文化条目',
              type: 'array',
              labels: { singular: '条目', plural: '文化条目' },
              fields: [row(text('title', '标题'), text('text', '说明'))],
            },
            row(text('historyTitleZh', '历程标题（中文）'), text('historyTitleEn', '历程标题（英文）')),
            row(area('historyDescriptionZh', '历程说明（中文）', '50%', 2), area('historyDescriptionEn', '历程说明（英文）', '50%', 2)),
            {
              name: 'history',
              label: '发展历程',
              type: 'array',
              labels: { singular: '节点', plural: '发展历程' },
              fields: [row(text('period', '时间', '25%'), text('text', '事件', '75%'))],
            },
          ],
        },
        {
          label: '产学研与荣誉',
          fields: [
            row(text('partnersTitleZh', '产学研标题（中文）'), text('partnersTitleEn', '产学研标题（英文）')),
            row(area('partnersDescriptionZh', '产学研说明（中文）', '50%', 2), area('partnersDescriptionEn', '产学研说明（英文）', '50%', 2)),
            {
              name: 'partners',
              label: '合作机构',
              type: 'array',
              labels: { singular: '机构', plural: '合作机构' },
              fields: [
                row(text('nameZh', '名称（中文）'), text('nameEn', '名称（英文）')),
                text('text', '合作说明', '100%'),
              ],
            },
            row(text('qualificationPartnersTitleZh', '资质页合作机构标题（中文）'), text('qualificationPartnersTitleEn', '资质页合作机构标题（英文）')),
            row(area('qualificationPartnersDescriptionZh', '资质页合作机构说明（中文）', '50%', 2), area('qualificationPartnersDescriptionEn', '资质页合作机构说明（英文）', '50%', 2)),
            row(text('honorsTitleZh', '荣誉标题（中文）'), text('honorsTitleEn', '荣誉标题（英文）')),
            row(area('honorsDescriptionZh', '荣誉说明（中文）', '50%', 2), area('honorsDescriptionEn', '荣誉说明（英文）', '50%', 2)),
            area('honorsSourceNoteZh', '荣誉来源说明（中文）', '50%', 2),
            area('honorsSourceNoteEn', '荣誉来源说明（英文）', '50%', 2),
            {
              name: 'honors',
              label: '荣誉资质',
              type: 'array',
              labels: { singular: '荣誉', plural: '荣誉资质' },
              fields: [
                text('title', '名称', '100%'),
                imagePair('image', 'imagePath', '证书/奖牌图片'),
              ],
            },
          ],
        },
        {
          label: '地址与服务网络',
          fields: [
            row(text('locationTitleZh', '标题（中文）'), text('locationTitleEn', '标题（英文）')),
            row(area('locationNoteZh', '地址说明（中文）', '50%', 2), area('locationNoteEn', '地址说明（英文）', '50%', 2)),
            row(text('serviceNetworkZh', '服务网络（中文）'), text('serviceNetworkEn', '服务网络（英文）')),
            row(text('serviceNetworkNoteZh', '服务说明（中文）'), text('serviceNetworkNoteEn', '服务说明（英文）')),
          ],
        },
      ],
    },
  ],
}

const researchPage: GlobalConfig = {
  slug: 'research-page',
  label: '技术与研发页面',
  admin: { ...common.admin, hideAPIURL: true },
  access: common.access,
  hooks: common.hooks,
  fields: [
    row(text('directionsTitleZh', '研发方向标题（中文）'), text('directionsTitleEn', '研发方向标题（英文）')),
    row(area('directionsDescriptionZh', '研发方向说明（中文）', '50%', 2), area('directionsDescriptionEn', '研发方向说明（英文）', '50%', 2)),
    {
      name: 'directions',
      label: '研发方向',
      type: 'array',
      labels: { singular: '方向', plural: '研发方向' },
      fields: [
        row({ name: 'icon', label: '图标', type: 'select', options: iconOptions, admin: { width: '20%' } }, text('badge', '标签', '40%'), text('href', '链接', '40%')),
        text('title', '标题', '100%'),
        area('text', '说明'),
      ],
    },
    row(text('focusTitleZh', '聚焦区标题（中文）'), text('focusTitleEn', '聚焦区标题（英文）')),
    row(area('focusTextZh', '聚焦区正文（中文）', '50%', 4), area('focusTextEn', '聚焦区正文（英文）', '50%', 4)),
    imagePair('focusImage', 'focusImagePath', '聚焦区配图'),
    row(text('focusImageAltZh', '配图替代文字（中文）'), text('focusImageAltEn', '配图替代文字（英文）')),
    row(text('focusLinkZh', '聚焦区链接文字（中文）'), text('focusLinkEn', '聚焦区链接文字（英文）')),
    row(text('processTitleZh', '应用流程标题（中文）'), text('processTitleEn', '应用流程标题（英文）')),
    row(area('processDescriptionZh', '应用流程说明（中文）', '50%', 2), area('processDescriptionEn', '应用流程说明（英文）', '50%', 2)),
    {
      name: 'process',
      label: '应用流程',
      type: 'array',
      labels: { singular: '步骤', plural: '应用流程' },
      fields: [row(text('title', '标题', '30%'), text('text', '说明', '70%'))],
    },
    row(text('contactTitleZh', '底部行动区标题（中文）'), text('contactTitleEn', '底部行动区标题（英文）')),
    row(area('contactDescriptionZh', '底部行动区说明（中文）', '50%', 2), area('contactDescriptionEn', '底部行动区说明（英文）', '50%', 2)),
  ],
}

const supportPage: GlobalConfig = {
  slug: 'support-page',
  label: '服务与支持页面',
  admin: { ...common.admin, hideAPIURL: true },
  access: common.access,
  hooks: common.hooks,
  fields: [
    row(text('networkTitleZh', '服务网络标题（中文）'), text('networkTitleEn', '服务网络标题（英文）')),
    row(area('networkDescriptionZh', '服务网络说明（中文）', '50%', 3), area('networkDescriptionEn', '服务网络说明（英文）', '50%', 3)),
    {
      name: 'cards',
      label: '服务卡片',
      type: 'array',
      labels: { singular: '卡片', plural: '服务卡片' },
      fields: [
        text('title', '标题', '100%'),
        area('text', '说明'),
        row(text('href', '链接', '50%'), text('link', '链接文字', '50%')),
      ],
    },
    imagePair('flowImage', 'flowImagePath', '服务流程图'),
    row(text('flowImageAltZh', '流程图替代文字（中文）'), text('flowImageAltEn', '流程图替代文字（英文）')),
    row(text('documentsTitleZh', '资料区标题（中文）'), text('documentsTitleEn', '资料区标题（英文）')),
    row(area('documentsDescriptionZh', '资料区说明（中文）', '50%', 2), area('documentsDescriptionEn', '资料区说明（英文）', '50%', 2)),
  ],
}

const legalPages: GlobalConfig = {
  slug: 'legal-pages',
  label: '法律与隐私',
  admin: { ...common.admin, hideAPIURL: true },
  access: common.access,
  hooks: common.hooks,
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: '法律声明（中文）',
          fields: [
            text('termsTitle', '标题', '100%'),
            area('termsIntro', '导语', '100%', 2),
            text('termsEffective', '生效日期', '100%'),
            legalSections('termsSections', '正文章节'),
          ],
        },
        {
          label: '法律声明（英文）',
          fields: [
            text('termsTitleEn', 'Title', '100%'),
            area('termsIntroEn', 'Introduction', '100%', 2),
            text('termsEffectiveEn', 'Effective date', '100%'),
            legalSections('termsSectionsEn', 'Sections'),
          ],
        },
        {
          label: '隐私声明（中文）',
          fields: [legalSections('privacySections', '隐私章节')],
        },
        {
          label: '隐私声明（英文）',
          fields: [legalSections('privacySectionsEn', 'Privacy sections')],
        },
      ],
    },
  ],
}

export const pageContentGlobals = [homePage, aboutPage, researchPage, supportPage, legalPages] as const
