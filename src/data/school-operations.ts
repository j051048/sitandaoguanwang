import type { Locale } from '@/lib/i18n'

export type SchoolOperationTopic = {
  id: string
  title: string
  titleEn: string
  body: string
  bodyEn: string
}

/** 食堂业务与台账六项；方案页 `SchoolOperations` 与后续页面共用。 */
export const schoolOperationTopics: SchoolOperationTopic[] = [
  {
    id: 'purchasing',
    title: '阳光采购与经费核对',
    titleEn: 'Purchasing and reconciliation',
    body: '采购员按订单收货，将称重、票证和差异记入验收记录。退货、入库、结算按单核对，财务可据此追查账实差异。智能验收终端及财务接口按学校现状评估。',
    bodyEn: 'Receive against orders, record weights and discrepancies, and reconcile returns, stock and settlement. Confirm terminal and finance interfaces for the school.',
  },
  {
    id: 'testing',
    title: '食材快检与不合格处置',
    titleEn: 'Ingredient testing',
    body: '先建供应商、库位和批次，再从库存发起任务。检测员在设备任务中心执行检测、上传结果。学校按批次查看记录，标记需隔离、复核或退货的食材。',
    bodyEn: 'Register suppliers, locations and batches. Run the assigned test at the instrument and upload the result. Review flagged batches for isolation, further checks or return.',
  },
  {
    id: 'menu',
    title: '食谱、过敏分组与菜单公示',
    titleEn: 'Menus and dietary groups',
    body: '按年龄或过敏需求维护人群组，编排一周带量食谱，调整菜肴和用量后查看营养与成本分析。学校审核后公示菜单，家长可提交反馈。',
    bodyEn: 'Plan weekly menus by age or dietary group, adjust ingredient quantities and review estimated nutrients and costs before publishing for family feedback.',
  },
  {
    id: 'patrol',
    title: '安全巡更与整改复核',
    titleEn: 'Patrols and corrective actions',
    body: '配置点位、路线、趟数与最小间隔。人员使用巡更棒或手机到点打卡，学校核对漏检与异常记录，并跟踪日管控、周排查、月调度中的整改任务。',
    bodyEn: 'Set checkpoints, routes and intervals. Record rounds by patrol device or phone, review missed checks, and track corrective actions through verification.',
  },
  {
    id: 'monitoring',
    title: '明厨亮灶与风险看板',
    titleEn: 'Kitchen monitoring and oversight',
    body: '人员晨检、证件到期和后厨视频提示进入岗位工作台。校方查看待处理事项，主管部门可按辖区汇总、派发检查并跟踪处置。',
    bodyEn: 'Review staff checks, expiring documents and kitchen video alerts. School leaders follow open issues while authorities can assign and track inspections across schools.',
  },
  {
    id: 'ai-report',
    title: 'AI 辅助整理检查材料',
    titleEn: 'AI-assisted inspection reports',
    body: '学校版演示展示如何用已有检查记录起草日管控、周排查和月调度材料。缺失记录由工作人员补核，草稿由负责人审核后归档。演示使用预设数据，接入范围按校评估。',
    bodyEn: 'The school demo uses sample records to draft daily, weekly and monthly inspection reports. Staff verify missing records and the responsible lead reviews each draft. Data connections are assessed for each school.',
  },
]

export function schoolOperationText(topic: SchoolOperationTopic, locale: Locale) {
  return locale === 'en' ? { title: topic.titleEn, body: topic.bodyEn } : { title: topic.title, body: topic.body }
}
