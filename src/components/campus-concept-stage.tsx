'use client'

import { useRef, useState, type ReactNode } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { localeHref, type Locale } from '@/lib/i18n'
import { CampusKitchenArt } from './campus-kitchen-art'
import './campus-concept.css'

type StageStep = {
  time: string
  pin: string
  record: string
  details: string
  guideHash: string
  fields: readonly (readonly [string, string])[]
  permissions: readonly [string, string, string]
}

type SampleDevice = {
  condition: string
  title: string
  why: string
  image: string
  width: number
  height: number
}

const STAGE_DATA: Record<Locale, {
  eyebrow: string
  subname: string
  h1Top: string
  h1Highlight: string
  leadTop: string
  leadBottom: string
  primarySelector: string
  primaryDemo: string
  secondaryEquip: string
  heroAria: string
  artAria: string
  artNote: string
  barAria: string
  viewExample: string
  prevStage: string
  nextStage: string
  chooseTitle: string
  openSelector: string
  openGuide: string
  conditionsAria: string
  suggestTag: string
  askDevice: string
  compareAll: string
  footnote: string
  dialogDisclaimer: string
  closeDialog: string
  roleAria: string
  roles: readonly [string, string, string]
  parentOnlyKey: string
  parentOnlyVal: string
  readGuide: string
  bookDemo: string
  steps: readonly StageStep[]
  devices: readonly SampleDevice[]
}> = {
  zh: {
    eyebrow: 'AI 阳光智慧食堂',
    subname: '学校食堂食品安全管理平台',
    h1Top: '一份午餐的',
    h1Highlight: '食安档案',
    leadTop: '今天的食材从哪里来？做过哪些快检？',
    leadBottom: '走进学校食堂，点开每一步的记录。',
    primarySelector: '看看我的食堂怎么配',
    primaryDemo: '预约学校平台演示',
    secondaryEquip: '已有设备怎么配',
    heroAria: '校园食安场景互动演示',
    artAria: '学校食堂等距示意，选择工位切换环节',
    artNote: '食堂流程示意',
    barAria: '选择食堂工作环节',
    viewExample: '看示例',
    prevStage: '上一环节',
    nextStage: '下一环节',
    chooseTitle: '食堂留样，缺哪一件设备？',
    openSelector: '打开完整选型助手',
    openGuide: '查看留样操作步骤',
    conditionsAria: '现有留样条件',
    suggestTag: '建议先核对',
    askDevice: '咨询这款设备',
    compareAll: '查看全套食堂设备',
    footnote: '设备图为示意。容积、分格、温控和接口需结合现场条件核对。',
    dialogDisclaimer: '虚构示例 · 非实际业务记录',
    closeDialog: '关闭',
    roleAria: '不同角色查看范围',
    roles: ['学校', '监管', '家长'],
    parentOnlyKey: '家长端',
    parentOnlyVal: '仅显示已公开信息',
    readGuide: '看操作指南',
    bookDemo: '预约演示',
    steps: [
      {
        time: '06:30',
        pin: '收货验货',
        record: '当日收货批次记录',
        details: '核对供应商、票证和到货温度，按批次登记。',
        guideHash: 'testing',
        fields: [
          ['到货批次', '蔬菜 · A01'],
          ['供应商', '示例配送中心'],
          ['收货核对', '数量、票证、温度'],
        ],
        permissions: [
          '登记收货批次、数量和温度，异常拒收。',
          '查看收货留痕和异常处置记录。',
          '仅查看已公开的供应商和批次来源，不展示内部单据。',
        ],
      },
      {
        time: '07:30',
        pin: '食材快检',
        record: '批次检测报告',
        details: '选择到货批次，核对检测项目与回传结果。',
        guideHash: 'testing',
        fields: [
          ['关联批次', '蔬菜 · A01'],
          ['检测项目', '农残快检'],
          ['记录状态', '待复核'],
        ],
        permissions: [
          '选择批次、登记项目，核对回传结果。',
          '查看抽检批次、项目与不合格处置。',
          '仅查看已发布的批次和结果摘要。待复核内容不展示。',
        ],
      },
      {
        time: '11:00',
        pin: '称重留样',
        record: '留样与消样台账',
        details: '查看菜品重量、标签、柜温和开门记录。',
        guideHash: 'retention',
        fields: [
          ['餐次', '午餐 · 清炒时蔬'],
          ['标签编号', '午餐 · S01'],
          ['留样记录', '称重、入柜、到期消样'],
        ],
        permissions: [
          '留样仪称重打签，留样柜记录温度和开门事件。',
          '查看留样完整率、温度和到期处置。',
          '可了解留样制度，不展示柜内明细。',
        ],
      },
      {
        time: '12:00',
        pin: '营养公示',
        record: '当周食谱公示版本',
        details: '核对分量和过敏原，家长可查看已发布菜单。',
        guideHash: 'menu',
        fields: [
          ['公示范围', '本周午餐'],
          ['示例菜品', '清炒时蔬'],
          ['公示版本', '第 1 版'],
        ],
        permissions: [
          '核对分量、过敏原与适用年龄段后发布。',
          '查看食谱、营养估算和公示记录。',
          '查看已发布食谱，草稿不可见。',
        ],
      },
    ],
    devices: [
      {
        condition: '已有适用的冷藏柜',
        title: 'AI 智能留样仪',
        why: '保留现有冷藏柜，补充称重、识别和标签打印。先确认扫码方式，以及留样记录能否接入现有台账。',
        image: '/images/school-sample-station.jpg',
        width: 255,
        height: 384,
      },
      {
        condition: '已有称重和打签设备',
        title: '智能留样柜',
        why: '重点核对每天餐次、样品盒尺寸和分格数量，确认开门权限、温度记录及标签如何对应。',
        image: '/images/school-sample-cabinet.png',
        width: 255,
        height: 384,
      },
      {
        condition: '新建或整体改造留样区',
        title: '留样柜与留样仪二合一',
        why: '在侧站称重打签，再放入主柜冷藏。先测量摆放尺寸和开门空间，核对电源与网络。',
        image: '/images/school-sample-combined.png',
        width: 254,
        height: 384,
      },
    ],
  },
  en: {
    eyebrow: 'AI School Kitchen',
    subname: 'Campus Food Safety Management Platform',
    h1Top: 'Safety records',
    h1Highlight: 'for one school lunch',
    leadTop: "Where did today's ingredients come from, and which rapid tests were run?",
    leadBottom: 'Step inside the school kitchen and inspect the record at each station.',
    primarySelector: 'Plan my kitchen',
    primaryDemo: 'Request a school demo',
    secondaryEquip: 'Match existing equipment',
    heroAria: 'Interactive school kitchen food safety walkthrough',
    artAria: 'Isometric school kitchen diagram, choose a station to switch steps',
    artNote: 'Illustrative kitchen workflow',
    barAria: 'Choose a kitchen workflow station',
    viewExample: 'Sample log',
    prevStage: 'Previous station',
    nextStage: 'Next station',
    chooseTitle: 'Which sample retention unit does your kitchen need?',
    openSelector: 'Open full equipment selector',
    openGuide: 'Read the retention guide',
    conditionsAria: 'Current sample retention setup',
    suggestTag: 'Recommended check',
    askDevice: 'Ask about this unit',
    compareAll: 'See all kitchen equipment',
    footnote: 'Equipment images are illustrative. Confirm capacity, compartments, temperature logging and interfaces on site.',
    dialogDisclaimer: 'Fictional example · Not a live customer record',
    closeDialog: 'Close',
    roleAria: 'Access scope by role',
    roles: ['School', 'Regulator', 'Family'],
    parentOnlyKey: 'Family view',
    parentOnlyVal: 'Published summary only',
    readGuide: 'Operating guide',
    bookDemo: 'Book a demo',
    steps: [
      {
        time: '06:30',
        pin: 'Receiving',
        record: 'Batch receiving log',
        details: 'Verify supplier, certificates and delivery temperature by batch.',
        guideHash: 'testing',
        fields: [
          ['Delivery batch', 'Produce · A01'],
          ['Supplier', 'Sample Distribution Hub'],
          ['Checks', 'Quantity, certificates, temp'],
        ],
        permissions: [
          'Log delivery batches, quantities and temperatures; reject anomalies.',
          'Review receiving audit trails and exception handling.',
          'View published supplier and source summary only; internal dockets stay private.',
        ],
      },
      {
        time: '07:30',
        pin: 'Rapid test',
        record: 'Batch test report',
        details: 'Select the received batch, verify test items and returned readings.',
        guideHash: 'testing',
        fields: [
          ['Linked batch', 'Produce · A01'],
          ['Test item', 'Pesticide residue screen'],
          ['Status', 'Pending review'],
        ],
        permissions: [
          'Select batches, assign test items and verify uploaded readings.',
          'Inspect sampled batches, test items and non-compliance follow-up.',
          'View published batch results only; unreviewed drafts remain hidden.',
        ],
      },
      {
        time: '11:00',
        pin: 'Retention',
        record: 'Retention & disposal ledger',
        details: 'Check dish weight, printed label, cabinet temperature and door events.',
        guideHash: 'retention',
        fields: [
          ['Meal period', 'Lunch · Seasonal greens'],
          ['Label ID', 'Lunch · S01'],
          ['Lifecycle', 'Weigh, store, timed disposal'],
        ],
        permissions: [
          'Weigh and print labels at the station; log cabinet temperatures and door access.',
          'Audit retention completeness, temperature curves and disposal logs.',
          'Read retention policy overview without cabinet-level operational details.',
        ],
      },
      {
        time: '12:00',
        pin: 'Menu notice',
        record: 'Published weekly menu',
        details: 'Confirm portions and allergens before publishing to families.',
        guideHash: 'menu',
        fields: [
          ['Scope', 'This week · Lunch'],
          ['Sample dish', 'Seasonal greens'],
          ['Edition', 'Version 1'],
        ],
        permissions: [
          'Check portion weights, allergens and age group suitability before release.',
          'Review menus, nutrition estimates and publication timestamps.',
          'Browse approved weekly menus; working drafts are not visible.',
        ],
      },
    ],
    devices: [
      {
        condition: 'Already have a suitable fridge',
        title: 'AI sample weighing station',
        why: 'Keep your existing refrigerator and add weighing, camera capture and label printing. Confirm barcode scanning and ledger integration first.',
        image: '/images/school-sample-station.jpg',
        width: 255,
        height: 384,
      },
      {
        condition: 'Already have weighing & labels',
        title: 'Smart sample cabinet',
        why: 'Check daily meal counts, sample box sizes and compartment count, plus door permissions, temperature logging and label matching.',
        image: '/images/school-sample-cabinet.png',
        width: 255,
        height: 384,
      },
      {
        condition: 'New or rebuilt retention area',
        title: 'Combined station & cabinet',
        why: 'Weigh and print labels on the side station, then place samples straight into refrigerated compartments. Measure floor space, door swing, power and network.',
        image: '/images/school-sample-combined.png',
        width: 254,
        height: 384,
      },
    ],
  },
}

function IconNorthEast() {
  return (
    <svg className="cc-ico" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 19 19 5M6 5h13v13" />
    </svg>
  )
}

function IconDown() {
  return (
    <svg className="cc-ico" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 3v17M5 13l7 7 7-7" />
    </svg>
  )
}

function IconRight() {
  return (
    <svg className="cc-ico" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 12h16m-7-7 7 7-7 7" />
    </svg>
  )
}

function IconPrev() {
  return (
    <svg className="cc-ico" viewBox="0 0 24 24" aria-hidden="true">
      <path d="m14 6-6 6 6 6" />
    </svg>
  )
}

function IconClose() {
  return (
    <svg className="cc-ico" viewBox="0 0 24 24" aria-hidden="true">
      <path d="m6 6 12 12M6 18 18 6" />
    </svg>
  )
}

export function CampusConceptStage({
  locale,
  breadcrumbs,
  selectorEnabled,
  selectorHref,
  demoHref,
  customIntro,
}: {
  locale: Locale
  breadcrumbs: ReactNode
  selectorEnabled: boolean
  selectorHref: string
  demoHref: string
  customIntro?: string
}) {
  const d = STAGE_DATA[locale]
  const [stage, setStage] = useState(1)
  const [stageTick, setStageTick] = useState(0)
  const [pick, setPick] = useState(0)
  const [pickTick, setPickTick] = useState(0)
  const [roleIdx, setRoleIdx] = useState(0)

  const pinRefs = useRef<(HTMLButtonElement | null)[]>([])
  const barRefs = useRef<(HTMLButtonElement | null)[]>([])
  const pickRefs = useRef<(HTMLButtonElement | null)[]>([])
  const roleRefs = useRef<(HTMLButtonElement | null)[]>([])
  const dialogRef = useRef<HTMLDialogElement | null>(null)
  const guideTriggerRef = useRef<HTMLAnchorElement | null>(null)
  const touchStart = useRef<{ x: number; y: number } | null>(null)

  const currentStep = d.steps[stage]
  const currentDevice = d.devices[pick]
  const guideHref = localeHref('/support/school-kitchen', locale) + '#' + currentStep.guideHash
  const fromPath = localeHref('/solutions/school-food-safety', locale) + '#sample-selection'

  const deviceQuoteHref = (deviceTitle: string) => {
    const params = new URLSearchParams({
      intent: 'product',
      mode: 'plan',
      context: 'school',
      subject: (locale === 'en' ? 'School kitchen | ' : '校园食堂｜') + deviceTitle,
      from: fromPath,
    })
    return `${localeHref('/contact', locale)}?${params.toString()}#inquiry-form`
  }

  const chooseStage = (next: number) => {
    const normalized = ((next % 4) + 4) % 4
    setStage(normalized)
    setStageTick(v => v + 1)
  }

  const selectDevice = (next: number) => {
    const normalized = ((next % 3) + 3) % 3
    setPick(normalized)
    setPickTick(v => v + 1)
  }

  const handleGroupKeys = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
    total: number,
    refs: React.MutableRefObject<(HTMLButtonElement | null)[]>,
    onSelect: (nextIndex: number) => void,
  ) => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return
    event.preventDefault()
    const next =
      event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? total - 1
          : (index + (event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 1) + total) % total
    refs.current[next]?.focus()
    onSelect(next)
  }

  const openDialog = (event: React.MouseEvent<HTMLAnchorElement>) => {
    const dlg = dialogRef.current
    if (!dlg || typeof dlg.showModal !== 'function') return
    event.preventDefault()
    setRoleIdx(0)
    if (!dlg.open) dlg.showModal()
  }

  const closeDialog = () => {
    dialogRef.current?.close()
    guideTriggerRef.current?.focus({ preventScroll: true })
  }

  const dialogRows =
    roleIdx === 2
      ? ([[d.parentOnlyKey, d.parentOnlyVal]] as const)
      : currentStep.fields

  return (
    <div className="campus-concept">
      <section className="cc-hero" aria-label={d.heroAria}>
        <div className="cc-w cc-stage">
          <div className="cc-intro">
            <div className="cc-crumbs">{breadcrumbs}</div>
            <div className="cc-ey">
              <i />
              {d.eyebrow}
            </div>
            <h1>
              {d.h1Top}{locale === 'en' ? ' ' : null}
              <br />
              <span>{d.h1Highlight}</span>
            </h1>
            <span className="cc-subname">{d.subname}</span>
            <p className="cc-lead">
              {customIntro ? (
                customIntro
              ) : (
                <>
                  {d.leadTop}
                  <br />
                  {d.leadBottom}
                </>
              )}
            </p>
            <div className="cc-actions school-hero__actions">
              {selectorEnabled ? (
                <Link className="cc-btn cc-main" prefetch={false} href={selectorHref + '#school'}>
                  {d.primarySelector} <IconNorthEast />
                </Link>
              ) : (
                <Link className="cc-btn cc-main" href={demoHref}>
                  {d.primaryDemo} <IconNorthEast />
                </Link>
              )}
              <a className="cc-btn cc-plain" href="#school-equipment">
                {d.secondaryEquip} <IconDown />
              </a>
            </div>
          </div>

          <div
            className="cc-art"
            aria-label={d.artAria}
            onTouchStart={event => {
              const t = event.touches[0]
              touchStart.current = event.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null
            }}
            onTouchCancel={() => {
              touchStart.current = null
            }}
            onTouchEnd={event => {
              const first = touchStart.current
              touchStart.current = null
              if (!first) return
              const t = event.changedTouches[0]
              const dx = t.clientX - first.x
              const dy = t.clientY - first.y
              if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.45) {
                chooseStage(stage + (dx > 0 ? -1 : 1))
              }
            }}
          >
            <CampusKitchenArt />
            {d.steps.map((step, i) => (
              <button
                key={step.time}
                ref={el => {
                  pinRefs.current[i] = el
                }}
                type="button"
                className="cc-reset cc-pin"
                data-stage={i}
                aria-pressed={stage === i}
                onClick={() => chooseStage(i)}
                onKeyDown={e => handleGroupKeys(e, i, d.steps.length, pinRefs, chooseStage)}
              >
                <i />
                <strong>{step.pin}</strong>
              </button>
            ))}
            <span className="cc-note">{d.artNote}</span>
          </div>
        </div>

        <div className="cc-legend">
          <div className="cc-w cc-flow">
            <div className="cc-bar" role="group" aria-label={d.barAria}>
              {d.steps.map((step, i) => (
                <button
                  key={step.time}
                  ref={el => {
                    barRefs.current[i] = el
                  }}
                  type="button"
                  className="cc-reset"
                  data-stage={i}
                  aria-pressed={stage === i}
                  onClick={() => chooseStage(i)}
                  onKeyDown={e => handleGroupKeys(e, i, d.steps.length, barRefs, chooseStage)}
                >
                  <span>{step.time}</span>
                  <b>{step.pin}</b>
                </button>
              ))}
            </div>

            <div
              key={stageTick}
              className="cc-event"
              data-anim={stageTick > 0 ? '1' : undefined}
              aria-live="polite"
              aria-atomic="true"
            >
              <a
                ref={guideTriggerRef}
                href={guideHref}
                aria-haspopup="dialog"
                onClick={openDialog}
              >
                <b>{currentStep.record}</b>
                <small>{d.viewExample}</small>
                <IconNorthEast />
              </a>
              <p>{currentStep.details}</p>
            </div>

            <div className="cc-arrows">
              <button
                type="button"
                className="cc-reset cc-round"
                aria-label={d.prevStage}
                onClick={() => chooseStage(stage - 1)}
              >
                <IconPrev />
              </button>
              <button
                type="button"
                className="cc-reset cc-round"
                aria-label={d.nextStage}
                onClick={() => chooseStage(stage + 1)}
              >
                <IconRight />
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="cc-block cc-w" id="sample-selection">
        <div className="cc-shead">
          <h2>{d.chooseTitle}</h2>
          {selectorEnabled ? (
            <Link prefetch={false} href={selectorHref + '#sample'}>
              {d.openSelector} <IconNorthEast />
            </Link>
          ) : (
            <Link href={localeHref('/support/school-kitchen', locale) + '#retention'}>
              {d.openGuide} <IconNorthEast />
            </Link>
          )}
        </div>

        <div className="cc-parts">
          <div className="cc-pick" role="group" aria-label={d.conditionsAria}>
            {d.devices.map((item, i) => (
              <button
                key={item.title}
                ref={el => {
                  pickRefs.current[i] = el
                }}
                type="button"
                className="cc-reset"
                aria-pressed={pick === i}
                onClick={() => selectDevice(i)}
                onKeyDown={e => handleGroupKeys(e, i, d.devices.length, pickRefs, selectDevice)}
              >
                <small>{String(i + 1).padStart(2, '0')}</small>
                <strong>{item.condition}</strong>
                <IconRight />
              </button>
            ))}
          </div>

          <div
            key={pickTick}
            className="cc-preview"
            data-anim={pickTick > 0 ? '1' : undefined}
            aria-live="polite"
          >
            <div className="cc-preview-media">
              <Image
                src={currentDevice.image}
                alt={currentDevice.title + (locale === 'en' ? ' illustration' : '示意图')}
                width={currentDevice.width}
                height={currentDevice.height}
                sizes="(max-width: 760px) 60vw, 260px"
              />
            </div>
            <div className="cc-preview-copy">
              <div className="cc-tag">{d.suggestTag}</div>
              <h3>{currentDevice.title}</h3>
              <p>{currentDevice.why}</p>
              <div className="cc-actions">
                <Link className="cc-btn cc-main" href={deviceQuoteHref(currentDevice.title)}>
                  {d.askDevice} <IconNorthEast />
                </Link>
                <Link
                  className="cc-btn cc-plain"
                  href={localeHref(`/products/${['school-sample-station', 'school-sample-cabinet', 'school-sample-workstation'][pick]}`, locale) + '?context=school'}
                >
                  {locale === 'en' ? 'Product page' : '查看产品单页'} <IconNorthEast />
                </Link>
                <a className="cc-btn cc-plain" href="#school-equipment">
                  {d.compareAll} <IconDown />
                </a>
              </div>
            </div>
          </div>
        </div>

        <noscript>
          <div className="cc-noscript-grid">
            {d.devices.map(item => (
              <article key={item.title}>
                <strong>{item.condition} → {item.title}</strong>
                <p>{item.why}</p>
                <Link className="text-link" href={deviceQuoteHref(item.title)}>
                  {d.askDevice}
                </Link>
              </article>
            ))}
          </div>
        </noscript>

        <p className="cc-footnote">{d.footnote}</p>
      </section>

      <dialog
        ref={dialogRef}
        className="cc-dialog"
        aria-labelledby="cc-dialog-title"
        onClick={event => {
          if (event.target === dialogRef.current) closeDialog()
        }}
        onClose={() => {
          guideTriggerRef.current?.focus({ preventScroll: true })
        }}
      >
        <div className="cc-logtop">
          <button
            type="button"
            className="cc-reset cc-round"
            aria-label={d.closeDialog}
            onClick={closeDialog}
          >
            <IconClose />
          </button>
          <div className="cc-ey">
            <i />
            {d.dialogDisclaimer}
          </div>
          <h3 id="cc-dialog-title">{currentStep.record}</h3>
        </div>
        <div className="cc-logbody">
          <dl className="cc-fields">
            {dialogRows.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <div className="cc-lensrow" role="group" aria-label={d.roleAria}>
            {d.roles.map((label, i) => (
              <button
                key={label}
                ref={el => {
                  roleRefs.current[i] = el
                }}
                type="button"
                className="cc-reset"
                aria-pressed={roleIdx === i}
                onClick={() => setRoleIdx(i)}
                onKeyDown={e => handleGroupKeys(e, i, d.roles.length, roleRefs, setRoleIdx)}
              >
                {label}
              </button>
            ))}
          </div>
          <p className="cc-policy" aria-live="polite">
            {currentStep.permissions[roleIdx]}
          </p>
          <div className="cc-actions">
            <Link className="cc-btn cc-main" href={guideHref}>
              {d.readGuide} <IconNorthEast />
            </Link>
            <Link className="cc-btn cc-plain" href={demoHref}>
              {d.bookDemo} <IconRight />
            </Link>
          </div>
        </div>
      </dialog>
    </div>
  )
}
