import type { Locale } from '@/lib/i18n'

/**
 * D01：校园食安六组能力/产品的唯一映射。
 * 稳定 key 供专题、方案页、选型目录、咨询摘要共用；产品只用真实目录 slug，
 * 没有已确认在售型号的分组保留“可对接第三方/接入咨询”，不编造型号。
 */
export type SchoolGroupKind = 'platform' | 'device' | 'integration'

export type SchoolSolutionGroup = {
  key: 'platform' | 'retention' | 'rapid-test' | 'morning' | 'vision' | 'environment'
  order: number
  kind: SchoolGroupKind
  zh: { name: string; capability: string; scene: string }
  en: { name: string; capability: string; scene: string }
  productSlugs: string[]
  sources: Array<{ zh: string; en: string; href: string }>
}

export const schoolSolutionGroups: SchoolSolutionGroup[] = [
  {
    key: 'platform',
    order: 1,
    kind: 'platform',
    zh: { name: '校园食安平台', capability: '把晨检、快检、留样、后厨与环境数据汇总到同一套台账，学校跟进异常、监管部门查看整改进度。', scene: '校方、食堂承包方与监管部门共用一套记录。' },
    en: { name: 'School food-safety platform', capability: 'Brings screening, testing, retention, kitchen and environment records into one ledger for the school and the regulator.', scene: 'One shared record for the school, the caterer and the regulator.' },
    productSlugs: ['school-food-safety-platform', 'device-data-platform'],
    sources: [
      { zh: '方案总览', en: 'Solution overview', href: '/solutions/school-food-safety' },
      { zh: '食堂操作指南', en: 'Kitchen operating guide', href: '/support/school-kitchen' },
    ],
  },
  {
    key: 'retention',
    order: 2,
    kind: 'device',
    zh: { name: '智能留样', capability: '按餐次称重、拍照、打印标签并记录入柜与到期消样；留样柜型号与容量按食堂规模在接入时确认。', scene: '按餐次记录菜品留样，按配置提醒消样。' },
    en: { name: 'Sample retention', capability: 'Weigh, photograph and label each meal sample, then trace cabinet storage and scheduled disposal; cabinet model is confirmed during onboarding.', scene: 'Per-meal retention with disposal reminders.' },
    productSlugs: ['school-sample-station', 'school-sample-cabinet', 'school-sample-workstation'],
    sources: [{ zh: '留样与设备清单', en: 'Retention and equipment list', href: '/solutions/school-food-safety#school-equipment' }],
  },
  {
    key: 'rapid-test',
    order: 3,
    kind: 'device',
    zh: { name: '食品快检', capability: '覆盖农药残留、兽药残留、真菌毒素等抽检项目；检测任务从平台下发，结果回传批次记录。', scene: '每日进货抽检与开学前集中排查。' },
    en: { name: 'Rapid food testing', capability: 'Covers pesticide, veterinary drug and mycotoxin screening; tasks are issued from the platform and results return to the batch record.', scene: 'Daily receiving checks and pre-term screening.' },
    productSlugs: ['efd-f1150', 'efd-f1560'],
    sources: [{ zh: '快检设备与参数', en: 'Testing instruments', href: '/products/category/rapid-testing' }],
  },
  {
    key: 'morning',
    order: 4,
    kind: 'device',
    zh: { name: '晨检与人员准入', capability: '开工前采集晨检记录并关联人员档案，异常提醒负责人复核；终端型号按门岗条件选配。', scene: '每日上岗前完成健康与着装检查。' },
    en: { name: 'Staff screening and access', capability: 'Captures pre-shift checks against staff profiles and flags exceptions; terminal model is selected for the entrance.', scene: 'Daily pre-shift health and workwear check.' },
    productSlugs: ['school-morning-check'],
    sources: [{ zh: '人员准入设备', en: 'Access equipment', href: '/solutions/school-food-safety#school-equipment' }],
  },
  {
    key: 'vision',
    order: 5,
    kind: 'device',
    zh: { name: '后厨 AI 视觉', capability: '连接现有后厨摄像头，辅助发现未戴工帽口罩、陌生人进入等情况，由负责人复核后处理。', scene: '后厨关键区域实时提示，记录可追溯。' },
    en: { name: 'Kitchen video analytics', capability: 'Connects existing kitchen cameras and flags workwear or access exceptions for staff review.', scene: 'Live prompts for key kitchen areas with traceable records.' },
    productSlugs: ['school-edge-box'],
    sources: [{ zh: '后厨监管设备', en: 'Kitchen oversight equipment', href: '/solutions/school-food-safety#school-equipment' }],
  },
  {
    key: 'environment',
    order: 6,
    kind: 'integration',
    zh: { name: '环境与安全物联', capability: '燃气、烟感、动火离人与室内环境检测接入平台，异常先提醒、再留痕。', scene: '后厨环境异常与动火作业时段监控。' },
    en: { name: 'Environment and safety IoT', capability: 'Gas, smoke, unattended-cooking and indoor environment sensors feed the platform; alerts are raised first and recorded next.', scene: 'Kitchen environment and hot-work windows.' },
    productSlugs: [],
    sources: [{ zh: '环境监测设备', en: 'Environmental monitors', href: '/solutions/school-food-safety#school-equipment' }],
  },
]

export function schoolGroupText(group: SchoolSolutionGroup, locale: Locale) {
  return locale === 'en' ? group.en : group.zh
}

export function schoolGroupKindLabel(kind: SchoolGroupKind, locale: Locale) {
  if (locale === 'en') return kind === 'platform' ? 'Platform' : kind === 'device' ? 'Device' : 'Integrable'
  return kind === 'platform' ? '平台能力' : kind === 'device' ? '在售设备' : '可对接/咨询配置'
}

export function schoolGroupInquiryHref(group: SchoolSolutionGroup, locale: Locale) {
  const params = new URLSearchParams({ subject: `${locale === 'en' ? 'School' : '学校食安'} · ${schoolGroupText(group, locale).name}`, intent: 'solution', group: group.key })
  return `${locale === 'en' ? '/en/contact' : '/contact'}?${params.toString()}`
}

type GroupKey = SchoolSolutionGroup['key']
const goalKeys: Record<import('../lib/school-selector/input').Task, GroupKey> = {
  sample: 'retention', test: 'rapid-test', staff: 'morning', camera: 'vision',
  patrol: 'environment', stock: 'platform', menu: 'platform', district: 'platform',
}
export function groupForTask(task: keyof typeof goalKeys) {
  return schoolSolutionGroups.find(group => group.key === goalKeys[task])!
}
export function groupCatalogHref(group: SchoolSolutionGroup, locale: Locale) {
  return (locale === 'en' ? '/en' : '') + '/products?solution=school-group-' + group.key
}
