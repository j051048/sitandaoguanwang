import type { Locale } from '@/lib/i18n'

type Copy = Record<Locale, string>

export type SchoolQuestion = {
  id: string
  /** D05：答案复核日期，页面上以 <time> 显示，与 JSON-LD 的更新日期一致 */
  updated: string
  q: Copy
  answer: Copy
  boundary: Copy
  href: string
  hrefLabel: Copy
}

export const schoolQuestions: SchoolQuestion[] = [
  {
    id: 'platform',
    updated: '2026-12-13',
    q: { zh: '平台到底能做什么？', en: 'What does the platform actually do?' },
    answer: {
      zh: '把收货、晨检、快检、留样、食谱公示和巡更整改记在同一份台账里，学校、监管和家长按权限看不同侧面。',
      en: 'It keeps receiving, staff checks, rapid testing, sample retention, menu publication and patrol follow-up in one record, with role-based views for school teams, regulators and families.',
    },
    boundary: {
      zh: '模块按学校现场配置，不默认包含所有能力；不承诺替代监管执法。',
      en: 'Modules are configured per site; not every capability is included by default, and the platform does not replace regulatory enforcement.',
    },
    href: '/solutions/school-food-safety',
    hrefLabel: { zh: '看方案与流程', en: 'See the workflow' },
  },
  {
    id: 'pilot',
    updated: '2026-12-13',
    q: { zh: '一间食堂想先试点，从哪里开始？', en: 'How does a single kitchen start a pilot?' },
    answer: {
      zh: '先选一个食堂，按现有流程找出缺口，只补最影响记录完整性的环节，再逐步接入设备和台账。',
      en: 'Start with one kitchen, map the current process, close the record-keeping gaps that matter most, then add devices and ledger steps as needed.',
    },
    boundary: {
      zh: '试点范围、设备数量和接入方式按现场确认，不按固定套餐售卖。',
      en: 'Pilot scope, device count and integration are confirmed per site rather than sold as a fixed package.',
    },
    href: '/contact?mode=demo',
    hrefLabel: { zh: '预约现场沟通', en: 'Book a walkthrough' },
  },
  {
    id: 'cabinet',
    updated: '2026-12-13',
    q: { zh: '装留样柜需要什么条件？', en: 'What does a sample cabinet need?' },
    answer: {
      zh: '先确认摆放位置、电源、网络和留样量，再决定柜体规格与是否配留样仪。',
      en: 'Confirm location, power, connectivity and sample volume first, then choose cabinet size and whether a sample scale is needed.',
    },
    boundary: {
      zh: '容量、温控区间和安装条件以具体型号资料为准，本页不替代现场勘察。',
      en: 'Capacity, temperature range and installation requirements depend on the model; this page does not replace a site survey.',
    },
    href: '/solutions/school-food-safety#sample-selection',
    hrefLabel: { zh: '对比留样方案', en: 'Compare retention options' },
  },
  {
    id: 'cabinet-vs-scale',
    updated: '2026-12-13',
    q: { zh: '留样柜和留样仪怎么选？', en: 'Cabinet or sample scale: which one?' },
    answer: {
      zh: '柜负责分区存放、开门记录和温度留痕；仪负责按餐次称重、拍照、打印标签。按学校是否已经称重记录来决定先补哪一件。',
      en: 'The cabinet handles segregated storage, door logs and temperature records; the scale handles weighing, photos and labels per meal. Choose the first piece based on which record the school is missing.',
    },
    boundary: {
      zh: '两件可单用也可连用，是否联动取决于部署方式。',
      en: 'Either can be used alone or together; whether they connect depends on the deployment.',
    },
    href: '/support/school-kitchen#retention',
    hrefLabel: { zh: '看留样操作', en: 'Read the retention steps' },
  },
  {
    id: 'rapid-test',
    updated: '2026-12-13',
    q: { zh: '快检设备怎么选？', en: 'How should rapid-testing equipment be chosen?' },
    answer: {
      zh: '先列清检测对象、批次量和检测场地，再按项目选设备；结果要能回传到对应批次。',
      en: 'List the targets, daily batch volume and available space first, then choose by test item; results should link back to the matching batch.',
    },
    boundary: {
      zh: '检测项目、检出限和适用场景以产品资料与现场验证为准。',
      en: 'Test items, detection limits and suitable scenarios follow the product documentation and on-site validation.',
    },
    href: '/products/category/rapid-testing',
    hrefLabel: { zh: '看快检设备', en: 'See rapid-testing products' },
  },
  {
    id: 'ai-boundary',
    updated: '2026-12-13',
    q: { zh: '明厨亮灶和 AI 监管的边界在哪里？', en: 'Where does AI monitoring stop?' },
    answer: {
      zh: 'AI 只做辅助提示，例如着装、区域入侵等常见场景；异常由食堂负责人复核后处理，处置结果进入台账。',
      en: 'AI provides prompts in common scenarios such as clothing or restricted areas; the kitchen lead reviews and handles exceptions, and the outcome goes into the ledger.',
    },
    boundary: {
      zh: '不承诺自动识别全部违规，也不自动生成处罚或上报。',
      en: 'It does not promise to detect every violation, and it does not issue penalties or reports automatically.',
    },
    href: '/solutions/school-food-safety#workflow',
    hrefLabel: { zh: '看后厨环节', en: 'See the kitchen step' },
  },
  {
    id: 'menu',
    updated: '2026-12-13',
    q: { zh: '带量食谱怎么用？', en: 'How are quantified menus used?' },
    answer: {
      zh: '先排一周餐次和用量，系统估算营养成分，家长端只看到已发布的版本，不展示内部草稿。',
      en: 'Plan the week and quantities first; the system estimates nutrition, and families only see the published version, never internal drafts.',
    },
    boundary: {
      zh: '营养估算为辅助计算，过敏原与最终供餐以学校审核为准。',
      en: 'Nutrition figures are estimates; allergens and final service are confirmed by the school.',
    },
    href: '/support/school-kitchen#menu',
    hrefLabel: { zh: '看公示环节', en: 'See the menu step' },
  },
  {
    id: 'trace',
    updated: '2026-12-13',
    q: { zh: '从采购到留样怎么追溯？', en: 'How does traceability work end to end?' },
    answer: {
      zh: '收货批次先入台账，快检、留样和整改都挂到同一批次号上，出现问题时按批次回查记录。',
      en: 'The receiving batch enters the ledger first; testing, retention and corrective actions attach to the same batch number so records can be traced back by batch.',
    },
    boundary: {
      zh: '批次字段和回查范围以实际部署的字段配置为准。',
      en: 'Batch fields and traceability scope depend on the deployed field configuration.',
    },
    href: '/solutions/school-food-safety#school-equipment',
    hrefLabel: { zh: '看设备与接入', en: 'See devices and integration' },
  },
  {
    id: 'integration',
    updated: '2026-12-13',
    q: { zh: '已有设备能接进来吗？需要准备什么？', en: 'Can existing devices be integrated? What is needed?' },
    answer: {
      zh: '先提供设备品牌、型号和可用接口，再确认点位、网络和由谁维护；没有接口的环节可以先用人工台账。',
      en: 'Share the existing brand, model and available interface first; then confirm locations, connectivity and ownership. Steps without an interface can start on a manual ledger.',
    },
    boundary: {
      zh: '平台不绑定单一硬件品牌，能否接入以接口实测为准。',
      en: 'The platform is not tied to one hardware brand; integration depends on a tested interface.',
    },
    href: '/contact?mode=device',
    hrefLabel: { zh: '提交设备情况', en: 'Describe your devices' },
  },
  {
    id: 'sequence',
    updated: '2026-12-13',
    q: { zh: '新建或改造食堂，应该先做哪一步？', en: 'New build or retrofit: what comes first?' },
    answer: {
      zh: '先把收货、晨检、快检、留样、公示和巡更的流程与点位画清楚，再定设备清单和接入顺序，避免先买设备后补流程。',
      en: 'Map the process and locations for receiving, staff checks, testing, retention, publication and patrol first; then set the device list and integration order so equipment does not arrive before the process.',
    },
    boundary: {
      zh: '流程梳理可与设备选型并行，但最终清单以现场确认和预算为准。',
      en: 'Process mapping can run alongside product selection, but the final list follows site confirmation and budget.',
    },
    href: '/contact?mode=plan',
    hrefLabel: { zh: '按场景看方案', en: 'Plan by scenario' },
  },
]
