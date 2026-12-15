import type { Locale } from '@/lib/i18n'

const copy = {
  zh: {
    eyebrow: '端 · 边 · 云',
    title: '一条数据链，从端到角色',
    intro: '现场采集、边缘汇总、云端留痕，再按监管、学校和家长的角色分发。设备接入与人工台账共用同一条记录链。',
    stages: [
      { index: '01', title: '食堂现场端', subtitle: '采集发生在这里', lines: ['晨检与人员健康证', '快检结果与批次', '留样称重、标签与扫码', '后厨视频与区域告警'] },
      { index: '02', title: '后厨边缘节点', subtitle: '断网也不丢记录', lines: ['AI 边缘计算盒就近汇总', '本地缓存、恢复后续传', '记录设备与操作人', '异常先提醒、后复核'] },
      { index: '03', title: '校园食安云', subtitle: '同一份台账', lines: ['收货、检测、留样、食谱', '采购与经费对账', '巡更与整改闭环', '权限、审计与数据导出'] },
      { index: '04', title: '角色工作台', subtitle: '按职责看到不同界面', lines: ['监管端：汇总与整改', '学校端：任务与台账', '家长端：公示菜单与来源', '不展示内部检查数据'] },
    ],
    note: '示意图描述数据流向，不代表所有设备都已预置接口；未接入设备可使用人工台账补录。',
  },
  en: {
    eyebrow: 'EDGE · CLOUD · ROLES',
    title: 'One data chain, from kitchen to role',
    intro: 'Capture at the kitchen, aggregate at the edge, retain in the cloud, then present by role. Connected devices and manual ledgers share one record chain.',
    stages: [
      { index: '01', title: 'Kitchen floor', subtitle: 'Where records begin', lines: ['Staff checks and certs', 'Test results and batches', 'Sample weight and scan', 'Kitchen video and alerts'] },
      { index: '02', title: 'Kitchen edge node', subtitle: 'Records survive outages', lines: ['AI edge box aggregates', 'Local cache, resume upload', 'Device and operator', 'Alert, then review'] },
      { index: '03', title: 'School food cloud', subtitle: 'One shared ledger', lines: ['Receiving, testing, retention', 'Purchasing and budget', 'Patrols and corrections', 'Permissions and audit'] },
      { index: '04', title: 'Role workspaces', subtitle: 'Different views by duty', lines: ['Regulator: summary', 'School: tasks and ledger', 'Family: menu and source', 'Internal data stays internal'] },
    ],
    note: 'This diagram describes the data flow, not a claim that every device has a prebuilt interface. Unconnected equipment can use manual ledger entry.',
  },
} as const

export function SchoolDataFlow({ locale }: { locale: Locale }) {
  const t = copy[locale]
  return (
    <section className="school-flow-band" id="data-flow">
      <div className="container">
        <div className="school-flow-head">
          <span>{t.eyebrow}</span>
          <h2>{t.title}</h2>
          <p>{t.intro}</p>
        </div>

        <div className="school-flow-desktop">
          <svg viewBox="0 0 1120 302" role="img" aria-labelledby="school-flow-title school-flow-desc">
            <title id="school-flow-title">{t.title}</title>
            <desc id="school-flow-desc">{t.intro} {t.stages.map((stage) => `${stage.title}: ${stage.lines.join('、')}`).join('；')}</desc>
            <defs>
              <marker id="school-flow-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
                <path d="M 0 0 L 10 5 L 0 10 z" fill="#74d6c7" />
              </marker>
            </defs>
            <g className="flow-grid">
              <path d="M0 48H1120M0 128H1120M0 208H1120M0 288H1120M0 368H1120" />
              <path d="M40 0V392M280 0V392M520 0V392M760 0V392M1000 0V392" />
            </g>
            {t.stages.map((stage, index) => {
              const x = 18 + index * 278
              return (
                <g key={stage.index} className="flow-stage">
                  <text className="flow-stage__index" x={x + 2} y="27">{stage.index}</text>
                  <rect x={x} y="54" width="236" height="220" rx="4" />
                  <text className="flow-stage__title" x={x + 18} y="86">{stage.title}</text>
                  <text className="flow-stage__subtitle" x={x + 18} y="109">{stage.subtitle}</text>
                  {stage.lines.map((line, lineIndex) => (
                    <g key={line}>
                      <circle cx={x + 21} cy={139 + lineIndex * 37} r="2.5" />
                      <text className="flow-stage__line" x={x + 32} y={144 + lineIndex * 37}>{line}</text>
                    </g>
                  ))}
                  {index < t.stages.length - 1 && (
                    <g className="flow-arrow">
                      <path d={`M${x + 244} 187 H${x + 264}`} markerEnd="url(#school-flow-arrow)" />
                    </g>
                  )}
                </g>
              )
            })}
          </svg>
        </div>

        <ol className="school-flow-mobile">
          {t.stages.map((stage, index) => (
            <li key={stage.index}>
              <span>{stage.index}</span>
              <div>
                <h3>{stage.title}</h3>
                <small>{stage.subtitle}</small>
                <p>{stage.lines.join(' · ')}</p>
              </div>
              {index < t.stages.length - 1 && <i aria-hidden="true">↓</i>}
            </li>
          ))}
        </ol>
        <p className="school-flow-note">{t.note}</p>
      </div>
    </section>
  )
}
