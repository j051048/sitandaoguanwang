import { groupForTask } from '../../data/school-solution-groups'
import type { Product } from '../../payload-types'
import { schoolInstrument } from '../school-instrument'
import { conditions, version, type Condition, type Selection, type Task } from './input'

export type Pair = [string, string]
export const labels = {
  school: ['学校 / 幼儿园', 'School or preschool'],
  authority: ['教育或监管单位', 'Education or oversight'],
  caterer: ['集中供餐单位', 'Catering provider'],
  upgrade: ['改造现有食堂', 'Upgrade a kitchen'],
  new: ['新建食堂', 'New kitchen'],
  explore: ['先了解可行性', 'Explore options'],
  single: ['单个场所', 'One site'],
  multi: ['多个场所', 'Multiple sites'],
  unknown: ['不确定', 'Unsure'],
  yes: ['有', 'Yes'],
  no: ['没有', 'No'],
  sample: ['留样与台账', 'Sample records'],
  test: ['食品快检', 'Food testing'],
  stock: ['收货与追溯', 'Receiving and tracing'],
  camera: ['后厨视频', 'Kitchen video'],
  staff: ['人员晨检', 'Staff checks'],
  menu: ['带量食谱', 'Menu planning'],
  patrol: ['环境与巡更', 'Site inspections'],
  district: ['跨校监管', 'Multi-school oversight'],
} satisfies Record<string, Pair>
export const questions: Record<Condition, Pair> = {
  cold: ['有可用于留样的冷藏柜吗？', 'Do you have suitable sample refrigeration?'],
  label: ['已有称重并打印留样标签的设备吗？', 'Can you weigh samples and print labels?'],
  test: ['已有食品安全快检仪吗？', 'Do you have a rapid food tester?'],
  stock: ['已有采购或收货系统吗？', 'Do you have purchasing or receiving software?'],
  camera: ['后厨已有摄像头吗？', 'Are kitchen cameras installed?'],
  staff: ['已有晨检设备吗？', 'Do you use staff check-in equipment?'],
  menu: ['已有电子食谱或排餐系统吗？', 'Do you plan menus electronically?'],
  patrol: ['已有传感器或巡更设备吗？', 'Are sensors or patrol devices installed?'],
  district: ['已有统一监管平台吗？', 'Is there a shared oversight platform?'],
}
export const consistency = {
  yes: ['条件一致', 'Similar sites'],
  no: ['条件不同', 'Sites differ'],
  unknown: ['条件待核对', 'Site variation unknown'],
} satisfies Record<string, Pair>
export function describe(input: Selection, lang: 0 | 1) {
  return [
    [
      labels[input.role],
      labels[input.stage],
      labels[input.scale],
      ...(input.same ? [consistency[input.same]] : []),
    ]
      .map((v) => v[lang])
      .join(' · '),
    input.goals.map((g) => labels[g][lang]).join(' / '),
    ...conditions(input.goals).map((k) => questions[k][lang] + ' ' + labels[input.answers[k]!][lang]),
  ]
}

// Each row is reuse, missing capability, verification, and an existing school page anchor.
const matrix: Record<Exclude<Task, 'sample'>, [Pair, Pair, Pair, string]> = {
  test: [
    ['先验证快检回传，暂缓换机', 'Test data export before replacing the instrument'],
    ['按检测对象评估校园快检仪', 'Match a rapid tester to the food test required'],
    [
      '核对项目、型号、导出样例和批次字段。餐具洁净度另行评估。',
      'Check test scope, model, sample export and batch IDs. Assess surface hygiene separately.',
    ],
    'device-test',
  ],
  stock: [
    ['先对照已有采购单和入库记录', 'Match existing purchase orders and receipts'],
    ['先建立批次，确需自动称重再评估收货秤', 'Define batches first, then assess weighing needs'],
    ['用一笔收货单核对供应商、订单和批次编码。', 'Trace a delivery by supplier, order and batch number.'],
    'workflow',
  ],
  camera: [
    ['先评估原有摄像头，暂缓换机', 'Review existing cameras before replacing them'],
    ['先确认点位和使用权限', 'Plan coverage and permissions first'],
    [
      '核对点位、协议、网络、查看权限和人工复核责任，无需提供视频。',
      'Review protocols, network, access and human review. No video is needed.',
    ],
    'device-kitchen',
  ],
  staff: [
    ['先核对晨检记录导出', 'Check existing data exports'],
    ['明确复核流程，再评估晨检终端', 'Define review steps before considering terminals'],
    [
      '核实岗位权限和异常复核人，无需提交人员档案。',
      'Identify staff roles and reviewers. No personal records are needed.',
    ],
    'device-morning',
  ],
  menu: [
    ['复用已有菜谱，先核实审核流程', 'Review existing recipes and approval steps'],
    ['先试用一周食谱编制与公示', 'Pilot a weekly menu and its publication'],
    [
      '准备汇总人数与菜品，确认审核和公示范围，无需默认添置硬件。',
      'Use aggregate counts and dishes. Confirm approvals and audience before considering hardware.',
    ],
    'workflow',
  ],
  patrol: [
    ['逐点核对已有设备', 'Review installed devices by location'],
    ['划定点位和巡查路线后再选设备', 'Map locations and routes before choosing devices'],
    ['核对协议、巡更记录和异常处置人。', 'Check protocols, inspection logs and responsibilities.'],
    'device-sensor',
  ],
  district: [
    ['先核对原监管平台的数据交换范围', 'Review existing data exchange permissions'],
    ['选一个场所验证整改流程', 'Pilot corrective actions at one site'],
    [
      '明确数据授权、统计口径和上报、分派、整改、复核责任。',
      'Agree data scope, measures and who reports, assigns, resolves and reviews issues.',
    ],
    'workflow',
  ],
}
const samples = {
  R01: [
    ['先验证原设备，暂不添置整机', 'Check existing devices before buying more'],
    ['试一次标签打印、扫码入柜和台账查询。', 'Test labelling, scanning into storage and record lookup.'],
  ],
  R02: [
    ['优先评估 AI 智能留样仪', 'Consider an AI sample station'],
    [
      '先核实原柜适用性、标签和台账接口，暂不重复配柜。',
      'Check cabinet suitability, labels and record integration before adding storage.',
    ],
  ],
  R03: [
    ['优先评估智能留样柜', 'Consider a smart sample cabinet'],
    [
      '核对原标签格式、分格、样品盒和场地，暂不重复配仪。',
      'Check labels, compartments, container dimensions and floor space. Retain the station for review.',
    ],
  ],
  R04: [
    ['二合一或分体配置，择一评估', 'Compare integrated and separate configurations'],
    [
      '整机与“柜＋仪”互为替代。核对餐次、动线、空间、电源与联网条件。',
      'Choose either a combined unit or a cabinet plus station. Check meal periods, layout, power and network.',
    ],
  ],
  R05: [
    ['先盘点留样环节，暂缓选型', 'Check existing sample handling before selection'],
    [
      '分别确认冷藏条件、称重和标签打印能力。',
      'Verify refrigeration, weighing and label printing separately.',
    ],
  ],
} satisfies Record<string, [Pair, Pair]>
export type Snapshot = { unavailable: boolean; models: { slug: string; model: string; updated: string }[] }
export function publicSnapshot(products: Product[], unavailable = false): Snapshot {
  const models = unavailable
    ? []
    : products
        .filter((p) => schoolInstrument(p) && p.model?.trim() && /^[a-z0-9-]+$/.test(p.slug))
        .map((p) => ({ slug: p.slug, model: p.model ?? '', updated: p.updatedAt }))
        .sort(
          (a, b) =>
            a.slug.localeCompare(b.slug, 'en') ||
            b.updated.localeCompare(a.updated, 'en') ||
            (a.model ?? '').localeCompare(b.model ?? '', 'en'),
        )
  return {
    unavailable,
    models: models.filter((v, i) => i === models.findIndex((p) => p.slug === v.slug)).slice(0, 3),
  }
}
export interface Advice {
  id: string
  goal: Task
  title: Pair
  check: Pair
  why: Pair
  anchor: string
}
export const implementation: Pair = [
  '核对现场条件 → 用一笔记录验证流程 → 确认后再扩展',
  'Check conditions → Pilot one record → Review before expanding',
]
export function evaluate(s: Selection, catalog: Snapshot) {
  const scope = s.role === 'authority' || s.goals.includes('district')
  const limited = scope || s.stage === 'explore' || (s.scale === 'multi' && s.same !== 'yes')
  const context: Pair[] = []
  if (s.stage === 'explore' && !scope)
    context.push([
      '先盘点已有条件，选一个流程试用，暂缓采购。',
      'Review existing resources and pilot one process before buying.',
    ])
  if (scope)
    context.push([
      '先明确数据授权与整改流程，选一个场所试点，不按学校数推算采购量。',
      'Agree permissions and pilot one site. Do not multiply equipment by school count.',
    ])
  if (s.role === 'caterer')
    context.push([
      '先核对供餐点、接收点、批次与交接责任。',
      'Identify the kitchen, receiving sites, batches and handover roles.',
    ])
  if (s.scale === 'multi')
    context.push([
      '先以一个代表性场所核对条件，其他场所逐一评估。',
      'Assess one representative site first and review others individually.',
    ])
  const rows = s.goals.map((goal): Advice => {
    if (goal === 'sample') {
      const { cold, label } = s.answers
      const id =
        limited || cold === 'unknown' || label === 'unknown'
          ? 'R05'
          : cold === 'yes'
            ? label === 'yes'
              ? 'R01'
              : 'R02'
            : label === 'yes'
              ? 'R03'
              : 'R04'
      return {
        goal,
        id,
        title: samples[id][0],
        check: samples[id][1],
        anchor: 'sample-selection',
        why: [0, 1].map(
          (l) =>
            ['冷藏 / 称重打签', 'Refrigeration / weighing and labels'][l] +
            ' · ' +
            labels[cold!][l] +
            ' / ' +
            labels[label!][l],
        ) as Pair,
      }
    }
    const [old, missing, check, anchor] = matrix[goal],
      state = s.answers[goal]!
    const kind = state === 'yes' ? 'reuse' : state === 'unknown' || limited ? 'check' : 'gap'
    return {
      goal,
      id: goal + '-' + kind,
      anchor,
      check,
      title:
        kind === 'reuse'
          ? old
          : kind === 'gap'
            ? missing
            : ['先盘点' + labels[goal][0] + '现状，暂缓选型', 'Review current arrangements before selection'],
      why: [questions[goal][0] + labels[state][0], questions[goal][1] + ' ' + labels[state][1]],
    }
  })
  const models = rows.some((r) => r.id === 'test-gap') && !catalog.unavailable ? catalog.models : []
  const revision = JSON.stringify([
    version,
    rows.map((r) => r.id),
    rows.some((r) => r.id === 'test-gap') && catalog.unavailable,
    models.map((m) => [m.slug, m.model, m.updated]),
  ])
  const conclusion: Pair =
    context[0] ??
    (rows.length === 1
      ? rows[0].title
      : [
          '先看' +
            labels[rows[0].goal][0] +
            '，再核对' +
            rows
              .slice(1)
              .map((r) => labels[r.goal][0])
              .join('、') +
            '。',
          'Start with ' +
            labels[rows[0].goal][1].toLowerCase() +
            ', then check ' +
            rows
              .slice(1)
              .map((r) => labels[r.goal][1].toLowerCase())
              .join(' and ') +
            '.',
        ])
  return { context, rows, models, revision, conclusion, implementation, ruleVersion: version }
}
export function brief(input: Selection, result: ReturnType<typeof evaluate>, l: 0 | 1) {
  return [
    l ? 'Confirmed conditions' : '客户确认条件',
    ...describe(input, l),
    (l ? 'Related functions: ' : '关联能力：') + [...new Set(input.goals.map(task => groupForTask(task)[l ? 'en' : 'zh'].name))].join(' / '),
    '',
    (l ? 'Preliminary assessment · ' : '选型建议 · ') + version,
    ...result.context.map((p) => p[l]),
    ...result.rows.map((r) => r.id + '  ' + r.title[l] + '\n' + (l ? 'Verify · ' : '待核实 · ') + r.check[l]),
    ...result.models.map((m) => (l ? 'Candidate · ' : '候选 · ') + m.model),
    result.implementation[l],
  ].join('\n')
}
