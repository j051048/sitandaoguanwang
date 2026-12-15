import type { Locale } from '@/lib/i18n'

export type SchoolDayRole = 'school' | 'regulator' | 'parent'

type Copy = Record<Locale, string>

export type SchoolDayStep = {
  id: string
  time: string
  title: Copy
  task: Copy
  school: Copy
  regulator: Copy
  parent: Copy
  output: Copy
  href?: string
}

export const schoolDayRoles: { id: SchoolDayRole; label: Copy }[] = [
  { id: 'school', label: { zh: '学校执行', en: 'School team' } },
  { id: 'regulator', label: { zh: '监管查看', en: 'Regulator' } },
  { id: 'parent', label: { zh: '家长公开', en: 'Families' } },
]

export const schoolDaySteps: SchoolDayStep[] = [
  {
    id: 'receiving',
    href: '/support/school-kitchen#testing',
    time: '06:30',
    title: { zh: '收货验货', en: 'Receiving goods' },
    task: { zh: '核对供应商、票证和到货温度，异常批次拒收并留痕。', en: 'Check supplier, paperwork and arrival temperature; reject and record any exception.' },
    school: { zh: '在收货单上登记批次、数量和温度，异常直接拒收。', en: 'Record batch, quantity and temperature; reject exceptions at the door.' },
    regulator: { zh: '查看收货留痕和异常处置记录。', en: 'Review receiving records and how exceptions were handled.' },
    parent: { zh: '查看已公开的供应商与批次来源，不展示内部单据。', en: 'See published supplier and batch sources; internal documents stay private.' },
    output: { zh: '当日收货批次记录', en: 'Receiving batch record' },
  },
  {
    id: 'morning-check',
    href: '/support/school-kitchen#patrol',
    time: '07:00',
    title: { zh: '晨检上岗', en: 'Morning staff checks' },
    task: { zh: '食堂人员完成晨检，异常人员调离直接接触食品岗位。', en: 'Staff complete pre-shift checks; anyone flagged is moved off food-contact work.' },
    school: { zh: '按人打卡，异常项由负责人复核并安排替岗。', en: 'Check in each person; the supervisor reviews exceptions and reassigns work.' },
    regulator: { zh: '查看晨检完成率和异常趋势。', en: 'Review completion rates and exception trends.' },
    parent: { zh: '只公开晨检制度与完成情况，不展示个人健康信息。', en: 'Only the policy and completion status are published; personal health data stays private.' },
    output: { zh: '晨检记录与替岗说明', en: 'Check-in record and reassignment note' },
  },
  {
    id: 'testing',
    time: '07:30',
    title: { zh: '食材快检', en: 'Ingredient testing' },
    task: { zh: '按到货批次抽检，结果回传对应批次。', en: 'Test incoming batches and attach results to the matching batch.' },
    school: { zh: '选择批次、登记检测项目，结果自动回传。', en: 'Pick the batch, register test items and let results return automatically.' },
    regulator: { zh: '查看抽检批次、项目和不合格处置。', en: 'Review batches, test items and how failures were handled.' },
    parent: { zh: '查看已发布的抽检批次与结果摘要。', en: 'See published batch and result summaries.' },
    output: { zh: '批次检测报告', en: 'Batch test report' },
    href: '/support/school-kitchen#testing',
  },
  {
    id: 'cooking',
    href: '/support/school-kitchen#patrol',
    time: '09:00',
    title: { zh: '后厨加工', en: 'Kitchen preparation' },
    task: { zh: '着装、区域和操作规范由视频辅助提示，异常转人工复核。', en: 'Video prompts flag workwear and area exceptions; people review every alert.' },
    school: { zh: '收到提示后现场复核，记录处理结果。', en: 'Check the alert on site and record the outcome.' },
    regulator: { zh: '查看告警数量、复核结果和未闭环事项。', en: 'Review alert volume, review outcomes and open items.' },
    parent: { zh: '不展示后厨画面，只公开管理制度与处置结果。', en: 'No kitchen footage is published; only rules and outcomes are shown.' },
    output: { zh: '告警复核记录', en: 'Alert review record' },
  },
  {
    id: 'retention',
    time: '11:00',
    title: { zh: '称重留样', en: 'Weighed sample retention' },
    task: { zh: '按餐次称重、拍照、打印标签，入柜并记录到期消样。', en: 'Weigh, photograph and label each meal sample; store it and record disposal at expiry.' },
    school: { zh: '留样仪称重打印，留样柜记录入柜温度和开门。', en: 'The station weighs and prints labels; the cabinet records storage temperature and door events.' },
    regulator: { zh: '查看留样完整率、温度和到期处置。', en: 'Review retention completeness, temperature and disposal.' },
    parent: { zh: '查看留样制度说明，不展示柜内明细。', en: 'See the retention policy; cabinet details stay internal.' },
    output: { zh: '留样与消样台账', en: 'Retention and disposal log' },
    href: '/support/school-kitchen#retention',
  },
  {
    id: 'menu',
    time: '12:00',
    title: { zh: '营养公示', en: 'Menu publication' },
    task: { zh: '发布当周带量食谱和营养估算，家长查看已发布版本。', en: 'Publish the weekly quantified menu and nutrition estimates; families see the published version.' },
    school: { zh: '核对年龄段、过敏原、分量和成本后发布。', en: 'Review age groups, allergens, portions and cost before publishing.' },
    regulator: { zh: '查看食谱、营养估算和公示记录。', en: 'Review menus, nutrition estimates and publication records.' },
    parent: { zh: '查看已发布食谱；未发布草稿不可见。', en: 'See published menus only; drafts stay hidden.' },
    output: { zh: '当周食谱公示版本', en: 'Published weekly menu' },
    href: '/support/school-kitchen#menu',
  },
  {
    id: 'patrol',
    time: '15:00',
    title: { zh: '巡查整改', en: 'Patrol and fixes' },
    task: { zh: '按点位巡更，未完成和超时事项进入整改清单。', en: 'Patrol checkpoints; incomplete or overdue rounds become fix-up tasks.' },
    school: { zh: '巡更打卡，整改任务指派到人并回填结果。', en: 'Check in at points, assign fixes and record results.' },
    regulator: { zh: '查看未完成、超时和整改闭环情况。', en: 'Review incomplete, overdue and closed items.' },
    parent: { zh: '只公开整改完成情况，不展示责任人和内部细节。', en: 'Only completion status is published; names and internal details stay private.' },
    output: { zh: '巡查与整改记录', en: 'Patrol and fix record' },
    href: '/support/school-kitchen#patrol',
  },
  {
    id: 'ledger',
    href: '/support/school-kitchen#retention',
    time: '17:00',
    title: { zh: '台账归档', en: 'Daily records' },
    task: { zh: '当日收货、晨检、检测、留样、巡查记录归档，形成可追溯台账。', en: 'Archive receiving, checks, tests, retention and patrol records into one traceable log.' },
    school: { zh: '核对当日缺项，补录说明后归档。', en: 'Check missing items, add notes and archive.' },
    regulator: { zh: '按日期抽查台账和异常处置。', en: 'Sample the log by date and review exception handling.' },
    parent: { zh: '查看当日公开摘要，不展示完整台账。', en: 'See the day summary; the full log stays internal.' },
    output: { zh: '当日追溯台账', en: 'Traceable daily log' },
  },
]
