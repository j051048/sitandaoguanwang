import type { Locale } from '@/lib/i18n'

type ArchNode = {
  code: string
  title: string
  sub: string
  items: readonly [string, string, string]
}

type ArchPreset = {
  eyebrow: string
  heading: string
  summary: string
  nodes: readonly [ArchNode, ArchNode, ArchNode, ArchNode]
  note: string
}

function getPreset(slug: string, locale: Locale): ArchPreset {
  const en = locale === 'en'

  if (slug === 'public-security') {
    return en
      ? {
          eyebrow: 'FIELD · EVIDENCE · COMMAND',
          heading: 'End-to-cloud forensic screening & evidence chain',
          summary: 'Link on-site trace screening, identity capture, encrypted transmission and case intelligence in one verifiable workflow.',
          nodes: [
            { code: '01', title: 'Crime & Inspection Scene', sub: 'Portable multi-module terminal', items: ['Raman & spectrophotometry', 'Colloidal gold & gas sensors', 'ID, fingerprint & RFID log'] },
            { code: '02', title: 'Encrypted Edge Record', sub: 'Offline-capable chain of custody', items: ['Tamper-evident timestamping', 'GPS / BeiDou coordinates', 'Offline queue & auto-sync'] },
            { code: '03', title: 'Forensic Data Hub', sub: 'Unified spectral & case repository', items: ['Adulterant spectral library', 'Cross-region case linking', 'Lab confirmation handoff'] },
            { code: '04', title: 'Command & Dispatch', sub: 'Role-based operational views', items: ['Risk hotspot early warning', 'Task dispatch & verification', 'Standardised evidence dossier'] },
          ],
          note: 'Diagram illustrates typical system architecture; encryption modules, network topology and deployment mode (on-premises or private cloud) are configured per unit.',
        }
      : {
          eyebrow: '现场端 · 物证链 · 研判云',
          heading: '端-云协同办案快检与物证闭环流向',
          summary: '将现场多模块快检初筛、身份生物特征关联、加密回传与后端线索研判串成一条可追溯物证链。',
          nodes: [
            { code: '01', title: '勘查现场终端', sub: '箱仪一体移动快检', items: ['拉曼光谱与分光胶体金', '有毒气体与辐射同步探测', '指纹、身份证与电子签核'] },
            { code: '02', title: '边缘物证固化', sub: '无网离线缓存续传', items: ['北斗 / GPS 时空坐标绑定', '国密级本地校验防篡改', '采样照片与谱图同源封存'] },
            { code: '03', title: '环食药侦数据中台', sub: '谱库比对与案件归档', items: ['违禁添加物特征指纹谱库', '初筛异常衔接实验室复检', '跨批次涉案主体线索聚合'] },
            { code: '04', title: '指挥调度与督办', sub: '多级权限分级查阅', items: ['重点场所风险态势预警', '专项排查任务下发与核销', '标准化电子勘验卷宗导出'] },
          ],
          note: '架构图展示典型端-云数据流向；专网隔离、本地化部署及接口字段按实战单位安全规范核定。',
        }
  }

  if (slug === 'food-safety') {
    return en
      ? {
          eyebrow: 'SAMPLING · SCREENING · SUPERVISION',
          heading: 'End-to-cloud food safety rapid testing data flow',
          summary: 'Connect market stalls, kitchens and testing stations with supervisory review and public transparency.',
          nodes: [
            { code: '01', title: 'Market & Kitchen Terminal', sub: 'Batch-linked rapid testing', items: ['Pesticide & vet-drug screen', 'Barcode & merchant binding', 'Instant thermal label print'] },
            { code: '02', title: 'Edge Data Gateway', sub: 'Standardised field upload', items: ['Unified unit & item codes', 'Offline storage & retry', 'Operator & instrument ID'] },
            { code: '03', title: 'Food Safety Cloud', sub: 'Traceability & risk ledger', items: ['Batch-to-supplier lookup', 'Non-compliant follow-up flow', 'Reagent & calibration log'] },
            { code: '04', title: 'Supervision & Disclosure', sub: 'Multi-role collaboration', items: ['District sampling dashboard', 'Targeted re-inspection tasks', 'Approved public summaries'] },
          ],
          note: 'Architecture overview for illustration; third-party instrument protocols and disclosure scope are confirmed per project.',
        }
      : {
          eyebrow: '采样端 · 边缘网关 · 监管云',
          heading: '从抽检台面到监管闭环的端-云数据流向',
          summary: '把农贸商超、基层快检站与餐饮后厨的每一次抽检结果，按统一批次标准汇入监管复核与公示台账。',
          nodes: [
            { code: '01', title: '基层快检终端', sub: '多通道并行初筛', items: ['农兽残与非法添加物筛查', '商户主体与进货批次扫码', '热敏不干胶标签即时打印'] },
            { code: '02', title: '边缘标准化汇聚', sub: '多机型协议归一', items: ['检测项目与计量单位对齐', '弱网本地暂存、恢复续传', '绑定仪器编号与检测人员'] },
            { code: '03', title: '食安智慧监管中台', sub: '全链条台账与预警', items: ['来源批次与票证双向回查', '阳性初筛复核与下架处置', '设备在线率与耗材效期管理'] },
            { code: '04', title: '分级监管与阳光公示', sub: '按角色隔离呈现', items: ['辖区抽检覆盖率与风险看板', '靶向专项抽检任务派发', '面向公众发布合规抽检摘要'] },
          ],
          note: '图示为典型端-云数据链路；既有第三方快检仪接入协议及政务平台对接范围按现场调研确认。',
        }
  }

  if (slug === 'agricultural-enforcement') {
    return en
      ? {
          eyebrow: 'FARM · ENFORCEMENT · TRACEABILITY',
          heading: 'End-to-cloud agricultural records & enforcement flow',
          summary: 'Unite farm parcel records, input supervision and mobile enforcement kits under one regional digital platform.',
          nodes: [
            { code: '01', title: 'Field & Input Site', sub: 'Mobile enforcement & farm app', items: ['Input & pesticide Raman check', 'Parcel & grower registration', 'Mobile inspection kit print'] },
            { code: '02', title: 'Offline Field Sync', sub: 'Built for remote rural sites', items: ['Offline form & photo capture', 'GIS parcel boundary tag', 'Resume sync on coverage'] },
            { code: '03', title: 'Digital Agriculture Cloud', sub: 'One-item-one-code archive', items: ['Input-to-harvest ledger', 'Certificate & QR issuance', 'Subsidy & compliance audit'] },
            { code: '04', title: 'Regional Oversight', sub: 'Three-tier coordination', items: ['Input counterfeit alerts', 'Cross-county patrol dispatch', 'Origin traceability inquiry'] },
          ],
          note: 'Illustrative data flow; regional data exchange standards and hardware kit configurations are tailored to local departments.',
        }
      : {
          eyebrow: '田间端 · 移动执法 · 数字农政云',
          heading: '农事记录与农资综合执法端-云业务流向',
          summary: '打通生产基地农事登记、农资门店移动快检与区域农业监管中台，构建“源头可管、去向可追”闭环。',
          nodes: [
            { code: '01', title: '田间与执法现场端', sub: '农事小程序 + 执法取证箱', items: ['农药隐性成分拉曼快筛', '地块主体与农资投入登记', '现场执法文书便携打印'] },
            { code: '02', title: '偏远弱网边缘同步', sub: '离线采集不丢单', items: ['无信号环境本地图文存证', '地理地块坐标自动锚定', '网络恢复后增量幂等同步'] },
            { code: '03', title: '数字农业监管中台', sub: '一品一码全周期档案', items: ['投入品—农事—检测关联', '承诺达标合格证赋码管理', '补贴核验与执法案件归档'] },
            { code: '04', title: '省市县三级协同', sub: '精准监管与溯源查询', items: ['问题农资跨区域流向预警', '双随机抽查任务派发复核', '入市农产品产地扫码溯源'] },
          ],
          note: '图示为标准端-云协同架构；具体省市农政平台对接接口与执法箱选配清单按项目需求定制。',
        }
  }

  if (slug === 'industrial-online') {
    return en
      ? {
          eyebrow: 'IN-LINE PROBE · EDGE · PROCESS CLOUD',
          heading: 'Continuous online analytical monitoring data flow',
          summary: 'Capture millisecond-to-second process signals directly from production lines or emission points.',
          nodes: [
            { code: '01', title: 'In-Situ Optical / MS Probe', sub: 'Non-destructive direct sampling', items: ['TOF-MS pptv trace gas inlet', 'NIR lock-in moisture sensing', 'Auto baseline & temp comp'] },
            { code: '02', title: 'Industrial Edge Controller', sub: 'PLC / DCS deterministic link', items: ['Modbus / OPC-UA protocol', 'Local ring-buffer storage', 'Interlock threshold trigger'] },
            { code: '03', title: 'Time-Series Analysis Hub', sub: 'Continuous trend engine', items: ['Multi-point waveform align', 'Drift & calibration tracking', 'Anomaly window snapshot'] },
            { code: '04', title: 'Plant & EHS Operations', sub: 'Real-time process control', items: ['24/7 concentration curves', 'Leak & excursion alerts', 'Audit-ready compliance logs'] },
          ],
          note: 'Illustrative process architecture; explosion-proof ratings, sampling lines and DCS protocols require on-site engineering survey.',
        }
      : {
          eyebrow: '在线探头 · 工业边缘 · 过程分析云',
          heading: '工业过程与痕量气体在线监测端-云流向',
          summary: '在管道、车间或排放点位实现免前处理连续采样，将秒级仪器响应与工况控制系统实时联动。',
          nodes: [
            { code: '01', title: '原位光学 / 质谱传感端', sub: '连续无损直接进样', items: ['飞行时间质谱秒级痕量监测', '在线近红外抗光扰水分检测', '宽温区环境动态参比补偿'] },
            { code: '02', title: '工业边缘测控网关', sub: '车间级高可靠通信', items: ['支持工业总线与控制协议', '断网环形队列本地持久化', '超限阈值毫秒级联锁输出'] },
            { code: '03', title: '时序谱图与设备中台', sub: '连续工况趋势引擎', items: ['多点位浓度曲线同步对齐', '传感器漂移与标定周期追踪', '异常波动时段原始谱图回放'] },
            { code: '04', title: '生产工艺与安环看板', sub: '全天候可视化值守', items: ['7×24 小时实时浓度态势', '微漏与工艺偏离分级告警', '合规环保与质控报表导出'] },
          ],
          note: '架构图展示通用在线监测数据链路；防爆等级、伴热采样管路及中控系统协议需经现场工况勘查确认。',
        }
  }

  return en
    ? {
        eyebrow: 'INSTRUMENT · EDGE · PLATFORM',
        heading: 'End-to-cloud testing & digital supervision architecture',
        summary: 'Connect field instruments, legacy equipment and role-based management portals through unified data standards.',
        nodes: [
          { code: '01', title: 'Field & Lab Instruments', sub: 'Multi-principle sensing', items: ['Spectroscopy & rapid test kits', 'Titration & moisture analysers', 'Barcode, batch & operator ID'] },
          { code: '02', title: 'Protocol & Edge Adapter', sub: 'Connect new & existing gear', items: ['Serial, LAN, Wi-Fi & 4G links', 'Unified field & unit mapping', 'Offline cache & manual fallback'] },
          { code: '03', title: 'Business Data Platform', sub: 'Single traceable ledger', items: ['Task -> reading -> review loop', 'Instrument status & calibration', 'Audit log & access control'] },
          { code: '04', title: 'Scenario Workspaces', sub: 'Tailored to each duty', items: ['Operator task execution', 'Supervisor anomaly closure', 'Exportable compliance reports'] },
        ],
        note: 'System integration scope, supported legacy models and deployment environment are confirmed after technical assessment.',
      }
    : {
        eyebrow: '感知端 · 协议适配 · 业务中台',
        heading: '检测装备与业务系统端-云协同数据流向',
        summary: '统一采样编号与指标字段标准，将前端快检/实验室仪器读数无缝汇入后端业务复核与监管闭环。',
        nodes: [
          { code: '01', title: '现场与实验室检测端', sub: '多技术路线装备协同', items: ['便携光谱与多通道快检装备', '实验室自动滴定与水分仪器', '样品批次扫码与人员绑定'] },
          { code: '02', title: '边缘采集与协议适配层', sub: '利旧接入与断网保护', items: ['串口、局域网与 4G 多制式', '异构仪器指标与单位标准化', '离线缓存续传与人工台账兜底'] },
          { code: '03', title: '行业数字业务中台', sub: '一源采集、全程留痕', items: ['任务下发—读数回传—复核', '设备在线状态与校准档案', '细粒度角色权限与操作审计'] },
          { code: '04', title: '多角色业务工作台', sub: '按岗位职责精准呈现', items: ['一线人员轻量化按单作业', '管理端异常预警与整改闭环', '标准化统计报表一键导出'] },
        ],
        note: '图示为标准端-云集成架构；既有第三方设备协议适配与私有化部署方案按现场技术评估确定。',
      }
}

export function SolutionArchitectureBand({ slug, locale }: { slug: string; locale: Locale }) {
  const preset = getPreset(slug, locale)
  const arrowId = `sol-arch-arrow-${slug}`
  const glowId = `sol-arch-glow-${slug}`

  return (
    <aside className="solution-arch-band" aria-labelledby="solution-arch-title">
      <div className="container">
        <div className="solution-arch-head">
          <span className="solution-arch-eyebrow">
            <i />
            {preset.eyebrow}
          </span>
          <h2 id="solution-arch-title">{preset.heading}</h2>
          <p>{preset.summary}</p>
        </div>

        <div className="solution-arch-svg-wrap">
          <svg viewBox="0 0 1160 286" role="img" aria-label={preset.heading}>
            <defs>
              <linearGradient id={glowId} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#39a9e6" stopOpacity="0.35" />
                <stop offset="50%" stopColor="#72f3d6" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#39a9e6" stopOpacity="0.65" />
              </linearGradient>
              <marker id={arrowId} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
                <path d="M 0 1 L 9 5 L 0 9 z" fill="#72f3d6" />
              </marker>
            </defs>

            {/* 精密光学背景网格 */}
            <g stroke="#1b4366" strokeWidth="1" opacity="0.55">
              <path d="M0 44H1160M0 124H1160M0 204H1160M0 268H1160" />
              <path d="M56 0V286M340 0V286M624 0V286M908 0V286" />
            </g>

            {preset.nodes.map((node, idx) => {
              const x = 16 + idx * 288
              return (
                <g key={node.code}>
                  {/* 顶部节点序号与微型矢量硬件/云端图标 */}
                  <rect x={x} y="16" width="38" height="22" rx="5" fill="#0d3556" stroke="#2d6894" />
                  <text x={x + 19} y="31" textAnchor="middle" fill="#82f0d5" fontSize="12" fontWeight="700" fontFamily="Consolas, ui-monospace, monospace">
                    {node.code}
                  </text>

                  {/* 节点卡片主体 */}
                  <rect x={x} y="48" width="252" height="214" rx="10" fill="#0b2842" stroke={idx === 2 ? '#3aa8c2' : '#255278'} strokeWidth={idx === 2 ? '1.6' : '1.2'} />
                  <path d={`M${x + 14} 48H${x + 102}`} stroke="#66ebd4" strokeWidth="2.4" strokeLinecap="round" />

                  {/* 右上角节点属性矢量微标 */}
                  {idx === 0 && (
                    <g transform={`translate(${x + 208}, 64)`} stroke="#72d8f3" strokeWidth="1.5" fill="none">
                      <rect x="0" y="2" width="24" height="18" rx="3" />
                      <path d="M5 13l4-4 4 3 6-5" stroke="#72f3d6" />
                    </g>
                  )}
                  {idx === 1 && (
                    <g transform={`translate(${x + 208}, 64)`} stroke="#72d8f3" strokeWidth="1.5" fill="none">
                      <rect x="2" y="5" width="20" height="14" rx="3" />
                      <circle cx="8" cy="12" r="1.8" fill="#72f3d6" stroke="none" />
                      <circle cx="14" cy="12" r="1.8" fill="#72f3d6" stroke="none" />
                      <path d="M7 2h10" />
                    </g>
                  )}
                  {idx === 2 && (
                    <g transform={`translate(${x + 208}, 63)`} stroke="#72f3d6" strokeWidth="1.5" fill="none">
                      <ellipse cx="12" cy="6" rx="10" ry="4" />
                      <path d="M2 6v6c0 2.2 4.5 4 10 4s10-1.8 10-4V6" />
                      <path d="M2 12v6c0 2.2 4.5 4 10 4s10-1.8 10-4v-6" />
                    </g>
                  )}
                  {idx === 3 && (
                    <g transform={`translate(${x + 208}, 64)`} stroke="#72d8f3" strokeWidth="1.5" fill="none">
                      <rect x="1" y="2" width="22" height="15" rx="2.5" />
                      <path d="M8 21h8M12 17v4" />
                      <path d="M6 12v-3M11 12V7M16 12V9" stroke="#72f3d6" strokeWidth="1.8" />
                    </g>
                  )}

                  <text x={x + 18} y="80" fill="#ffffff" fontSize="17" fontWeight="700">
                    {node.title}
                  </text>
                  <text x={x + 18} y="102" fill="#89b8d8" fontSize="12.5">
                    {node.sub}
                  </text>
                  <line x1={x + 18} y1="116" x2={x + 234} y2="116" stroke="#1b4366" strokeDasharray="3 3" />

                  {node.items.map((item, lineIdx) => {
                    const cy = 142 + lineIdx * 36
                    return (
                      <g key={item}>
                        <circle cx={x + 23} cy={cy - 4} r="3" fill="#5ce6c8" />
                        <text x={x + 35} y={cy} fill="#d7eaf8" fontSize="13.5">
                          {item}
                        </text>
                      </g>
                    )
                  })}

                  {/* 级间双轨数据流向连接器 */}
                  {idx < 3 && (
                    <g>
                      <path
                        d={`M${x + 254} 148 H${x + 282}`}
                        stroke={`url(#${glowId})`}
                        strokeWidth="2.2"
                        markerEnd={`url(#${arrowId})`}
                      />
                      <path
                        d={`M${x + 284} 166 H${x + 256}`}
                        stroke="#356c96"
                        strokeWidth="1.3"
                        strokeDasharray="3 3"
                      />
                    </g>
                  )}
                </g>
              )
            })}
          </svg>
        </div>

        <ol className="solution-arch-mobile">
          {preset.nodes.map((node, idx) => (
            <li key={node.code}>
              <div className="solution-arch-mobile__top">
                <span>{node.code}</span>
                <div>
                  <h3>{node.title}</h3>
                  <small>{node.sub}</small>
                </div>
              </div>
              <p>{node.items.join(' · ')}</p>
              {idx < 3 && <i aria-hidden="true">↓</i>}
            </li>
          ))}
        </ol>

        <p className="solution-arch-note">{preset.note}</p>
      </div>
    </aside>
  )
}
