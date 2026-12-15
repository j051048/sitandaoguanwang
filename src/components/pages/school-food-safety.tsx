import { selectorEnabled, selectorPath } from '@/lib/school-selector/input'
import Link from 'next/link'
import {
  Archive,
  ArrowUpRight,
  BarChart3,
  Boxes,
  Calculator,
  ClipboardCheck,
  Compass,
  FlaskConical,
  Salad,
  ScanLine,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Thermometer,
  Video,
} from 'lucide-react'
import { SchoolEquipment } from './school-equipment'
import { SchoolDayTimeline } from './school-day-timeline'
import { schoolQuestions } from '@/data/school-questions'
import { dedupeQuestions } from '@/lib/school-faq'
import { SchoolQuestions } from './school-questions'
import { localeHref, type Locale } from '@/lib/i18n'
import { getCatalog, getHomeHighlights } from '@/lib/catalog'
import type { HomeHighlight } from '@/payload-types'
import { SchoolDirectory } from './school-directory'
import { SchoolSolutionGroups } from '../school-solution-groups'
import { SchoolDataFlow } from './school-data-flow'
import { schoolInstrument } from '@/lib/school-instrument'
import { pageMetadata } from '@/lib/metadata'
import { JsonLd } from '../json-ld'
import { faqJsonLd, serviceJsonLd } from '@/lib/structured-data'
import { siteURL } from '@/lib/constants'
import { Breadcrumbs } from '../site'
import { Button } from '../ui/button'
import { PageEvent } from '../analytics-events'
import { CampusConceptStage } from '../campus-concept-stage'
import './school-food-safety.css'

export const schoolPath = '/solutions/school-food-safety'

const copy = {
  zh: {
    title: 'AI 阳光智慧食堂',
    kicker: 'AI数智校园食品安全共治平台',
    intro: '从食材进校、快检、留样到一周带量食谱与家长公示，每一步都有记录。学校跟进异常，监管部门查看整改进度，家长了解每周菜单。',
    ask: '预约学校平台演示',
    modules: '八项核心能力',
    modulesIntro: '不是一套孤立软件，而是覆盖食堂日常的八个工作模块；可按学校现有设备与流程分批启用。',
    roles: '岗位上看到什么',
    devices: '配套设备与接入方式',
    devicesIntro: '平台不绑定单一硬件。快检、晨检、留样、视频、温湿度与巡更设备可按现有品牌和接口评估接入；没有设备的环节也可先用人工台账。',
    pilot: '从一间食堂开始',
    pilotSteps: [
      ['先盘点', '核对现有快检设备、摄像头、留样设施、供应商目录和财务接口，确定哪些数据能自动接入、哪些先人工录入。'],
      ['再试跑', '选一间食堂，先跑收货、检测、留样三条线；由后勤和食安总监逐条核对台账，确认岗位分工和异常处置。'],
      ['后扩展', '试跑稳定后，再接入带量食谱、营养分析、阳光采购和多校监管。按学校预算与使用频率排优先级。'],
    ],
    boundary: '页面中的流程与模块来自产品资料；具体设备型号、接口、部署方式和上线范围以学校现状评估为准。演示数据不构成效果承诺。',
    demo: '安排一次按岗位的演示',
    detail: '请在咨询中注明学校类型、食堂数量、现有设备，以及希望先看的环节，例如食材快检、智能留样或一周带量食谱。',
    solutions: '解决方案',
    roleList: [
      ['校长 / 园领导', '看一张驾驶舱：今日风险、待整改、食材与经费异常；不需要逐条翻台账。', Compass],
      ['食安总监 / 后勤', '组织日管控、周排查、月调度，分派整改并复核；维护供应商、设备和人员档案。', ShieldCheck],
      ['食堂 / 验收 / 仓管', '按任务完成收货验收、食材快检、晨检、留样入柜与消样，异常直接转交负责人。', ClipboardCheck],
      ['采购员', '按食堂需求下采购单，核对到货品种、数量和票证，记录短送、退货等差异。', ShoppingBag],
      ['财务人员', '核对采购单、验收记录和实际领用量，追查膳食支出或食材成本出现差异的批次。', Calculator],
      ['家长', '看已公示的菜单和食材信息，提交用餐反馈；看不到内部检查记录与学生个人信息。', Smartphone],
    ] as const,
    moduleList: [
      ['基础信息', '学校、食堂、人员、供应商、库位与设备档案。', Boxes],
      ['食材溯源', '批次、票证、入库、库存与去向，按批次回查。', ScanLine],
      ['人员晨检', '健康证到期、晨检记录与异常复核。', Thermometer],
      ['食材检测', '从库存发起任务，设备执行，结果回传与不合格处置。', FlaskConical],
      ['智能留样', '按餐次称重拍照、打印标签、扫码入柜、到期消样。', Archive],
      ['AI 明厨亮灶', '后厨视频接入，着装、区域等提示由负责人复核。', Video],
      ['营养膳食', '带量食谱、营养分析、成本测算与菜单公示。', Salad],
      ['监管自查与风险预警', '按校汇总检测结果、告警与整改进度，分级处理风险。负责人可从看板追查待办。', BarChart3],
    ] as const,
  },
  en: {
    title: 'AI school kitchen',
    kicker: 'AI campus food safety platform',
    intro: 'Connect ingredient intake, rapid testing, sample retention, weekly menus and family disclosure in one traceable workflow. Regulators, schools and families each see a workspace built for their role.',
    ask: 'Request a school demo',
    modules: 'Eight core capabilities',
    modulesIntro: 'Not a stand-alone app, but eight modules covering the kitchen day. Schools can enable them in phases around existing equipment and procedures.',
    roles: 'What each role sees',
    devices: 'Equipment and interfaces',
    devicesIntro: 'The platform is not tied to one hardware brand. Testers, check-in terminals, sample scales, cabinets, cameras, sensors and patrol devices can be assessed against existing interfaces; steps without equipment can start on manual records.',
    pilot: 'Start with one kitchen',
    pilotSteps: [
      ['Inventory', 'Review existing testers, cameras, sample storage, supplier records and finance interfaces. Decide what can be integrated and what starts as manual entry.'],
      ['Pilot', 'In one kitchen, run receiving, testing and sample retention first. The catering team and food safety lead verify each record, role and exception path.'],
      ['Expand', 'After the pilot is stable, add menu planning, nutrition, procurement and multi-school oversight in the order that matches budget and daily use.'],
    ],
    boundary: 'Workflows and modules on this page come from product materials. Equipment models, interfaces, deployment and scope are confirmed against each school. Demonstration data is not a performance commitment.',
    demo: 'Arrange a role-based demonstration',
    detail: 'Tell us the school type, number of kitchens, existing equipment and the first workflow you want to see, such as ingredient testing, sample retention or weekly menu planning.',
    solutions: 'Solutions',
    roleList: [
      ['School leaders', 'One dashboard for today’s risks, corrective actions and ingredient or budget exceptions — no need to read every ledger.', Compass],
      ['Food safety lead', 'Organise daily checks, weekly reviews and monthly reviews, assign corrective actions and verify them; maintain supplier, equipment and staff records.', ShieldCheck],
      ['Catering and stores', 'Complete receiving, rapid testing, staff checks, sample storage and disposal by task, escalating exceptions to the responsible lead.', ClipboardCheck],
      ['Purchasing staff', 'Order ingredients for the kitchen, check quantities and delivery documents, and record short deliveries or returns.', ShoppingBag],
      ['Finance staff', 'Reconcile orders, receipts and quantities issued to the kitchen, then trace differences in food costs to the relevant batch.', Calculator],
      ['Families', 'See published menus and ingredient information and submit meal feedback, without access to internal inspection records or pupil data.', Smartphone],
    ] as const,
    moduleList: [
      ['Master data', 'Schools, kitchens, staff, suppliers, storage locations and equipment.', Boxes],
      ['Ingredient traceability', 'Batches, documents, intake, stock and destination, searchable by batch.', ScanLine],
      ['Staff checks', 'Health certificate expiry, pre-shift checks and exception review.', Thermometer],
      ['Ingredient testing', 'Start a task from stock, run it on the instrument, upload the result and handle failures.', FlaskConical],
      ['Sample retention', 'Weigh and photograph each meal sample, print a label, scan into the cabinet and scan out at disposal.', Archive],
      ['AI kitchen monitoring', 'Connect kitchen cameras; alerts about workwear or restricted areas are reviewed by a person.', Video],
      ['Menu and nutrition', 'Quantity-based menus, nutrition analysis, cost estimates and menu publication.', Salad],
      ['Inspections and risk alerts', 'Review test results, alerts and corrective actions by school. The responsible lead can follow up on open issues by risk level.', BarChart3],
    ] as const,
  },
}

export function schoolMetadata(locale: Locale) {
  const t = copy[locale]
  return pageMetadata(t.title, t.intro, localeHref(schoolPath, locale), '/images/school-oversight.webp', locale, { zh: schoolPath, en: localeHref(schoolPath, 'en') })
}

export function schoolSearchEntry(locale: Locale) {
  return {
    title: copy[locale].title,
    description: copy[locale].intro,
    href: localeHref(schoolPath, locale),
    searchText: [copy.zh.title, copy.en.title, copy.zh.intro, copy.en.intro, copy.zh.kicker, copy.en.kicker,
      ...schoolQuestions.flatMap(item => [item.q.zh, item.q.en, item.answer.zh, item.answer.en]),
      '学校食堂留样 学校食安平台 学校食品安全平台 食品安全快检 学校食堂 阳光智慧食堂 阳光采购 智能晨检 智能留样 智能留样柜 带量食谱 膳食营养 安全巡更 巡更漏检 家长公示 校园食安 campus cafeteria nutrition',
      ...copy.zh.moduleList.map(([title]) => title), ...copy.en.moduleList.map(([title]) => title)].join(' ').normalize('NFKC').toLocaleLowerCase(),
  }
}

export async function SchoolFoodSafety({ locale }: { locale: Locale }) {
  const [catalog, slides] = await Promise.all([getCatalog(), getHomeHighlights()])
  const legacy = slides.items.find(item => (item.linkType as string) === 'school') as
    | (HomeHighlight & { schoolIntro?: string; schoolIntroEn?: string })
    | undefined
  const customIntro = (locale === 'en' ? legacy?.schoolIntroEn : legacy?.schoolIntro)?.trim()
  const copyBoundary = { zh: '边界：', en: 'Boundary: ' }
  const priority = typeof legacy?.product === 'object' ? legacy.product?.id : legacy?.product
  const models = catalog.products.filter(schoolInstrument).sort((a, b) => Number(b.id === priority) - Number(a.id === priority))
  const t = { ...copy[locale], intro: customIntro || copy[locale].intro }
  const ask = localeHref('/contact', locale) + '?intent=solution&mode=demo&subject=' + encodeURIComponent((locale === 'en' ? 'School platform demo | ' : '学校平台演示｜') + t.title) + '&from=' + encodeURIComponent(localeHref(schoolPath, locale)) + '&context=school#inquiry-form'
  const askFit = localeHref('/contact', locale) + '?intent=solution&mode=device&subject=' + encodeURIComponent(locale === 'en' ? 'Existing equipment integration review | school kitchen' : '现有设备接入评估｜校园食堂') + '&from=' + encodeURIComponent(localeHref(schoolPath, locale)) + '&context=school#inquiry-form'

  return (
    <div className="school-platform">
      <PageEvent event="school_topic_enter" />
      <JsonLd data={serviceJsonLd({ name: t.title, description: t.intro, url: siteURL() + localeHref(schoolPath, locale), siteUrl: siteURL() })} />
      <JsonLd data={faqJsonLd(dedupeQuestions(
        schoolQuestions.map(item => ({ question: item.q[locale], answer: item.answer[locale] + ' ' + copyBoundary[locale] + item.boundary[locale] })),
      ))} />

      <CampusConceptStage
        locale={locale}
        breadcrumbs={<Breadcrumbs locale={locale} items={[{ label: t.solutions, href: localeHref('/solutions', locale) }, { label: t.title }]} />}
        selectorEnabled={selectorEnabled}
        selectorHref={localeHref(selectorPath, locale)}
        demoHref={ask}
        customIntro={customIntro}
      />

      <div id="workflow" style={{ scrollMarginTop: 105 }} />
      <SchoolDayTimeline locale={locale} ask={ask} />

      <SchoolSolutionGroups locale={locale} products={catalog.products} />

      <SchoolDataFlow locale={locale} />

      <section className="light-section section" id="capabilities">
        <div className="container school-capabilities">
          <div className="school-section-head">
            <h2>{t.modules}</h2>
            <p>{t.modulesIntro}</p>
          </div>
          <div className="school-capability-grid">
            {t.moduleList.map(([title, body, Icon], index) => (
              <article key={title}>
                <span className="school-capability__index">{String(index + 1).padStart(2, '0')}</span>
                <Icon size={21} />
                <h3>{title}</h3>
                <p>{body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section container school-roles-section">
        <div className="school-section-head">
          <h2>{t.roles}</h2>
        </div>
        <div className="school-role-grid">
          {t.roleList.map(([role, body, RoleIcon]) => (
            <article key={role}>
              <RoleIcon size={20} />
              <h3>{role}</h3>
              <p>{body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="light-section section" id="school-equipment">
        <div className="container">
          <div className="school-section-head">
            <h2>{t.devices}</h2>
            <p>{t.devicesIntro}</p>
          </div>
          <div className="school-options">
            <div>
              <h3>{locale === 'en' ? 'Connect existing devices' : '已有设备，核对接入'}</h3>
              <p>{locale === 'en' ? 'Have the model, data export format and available interfaces ready.' : '准备设备型号、数据导出格式和接口说明，核对哪些记录可以自动回传。'}</p>
              <Link className="text-link" href={askFit}>
                {locale === 'en' ? 'Request a compatibility review' : '评估现有设备接入'} <ArrowUpRight size={16} />
              </Link>
            </div>
            <div>
              <h3>{locale === 'en' ? 'Equip a new kitchen' : '新建食堂，选择配置'}</h3>
              <p>{locale === 'en' ? 'Start with test targets, daily batch volumes and the number of kitchens.' : '先确定食堂数量、检测对象和每天的样品批次，再选择仪器和配套耗材。'}</p>
              <a href="#device-test" className="text-link">
                {locale === 'en' ? 'See testing options' : '查看快检机型'} <ArrowUpRight size={16} />
              </a>
            </div>
          </div>
          <SchoolEquipment locale={locale} models={models} askFit={askFit} />
          <div className="school-equipment-links">
            <Link className="text-link" href={localeHref('/products/category/smart-terminals', locale)}>
              {locale === 'en' ? 'Browse all school food-safety equipment' : '浏览全部校园食安设备'} <ArrowUpRight size={17} />
            </Link>
            <Link className="text-link" href={askFit}>
              {locale === 'en' ? 'Check a site configuration' : '按现场核对配置'} <ArrowUpRight size={17} />
            </Link>
          </div>
        </div>
      </section>

      <SchoolDirectory locale={locale} />

      <section className="section container school-pilot">
        <div className="school-section-head">
          <h2>{t.pilot}</h2>
        </div>
        <div className="school-pilot-grid">
          {t.pilotSteps.map(([title, body], index) => (
            <article key={title}>
              <span>{String(index + 1).padStart(2, '0')}</span>
              <h3>{title}</h3>
              <p>{body}</p>
            </article>
          ))}
        </div>
        <p className="school-boundary">
          <ClipboardCheck size={17} /> {t.boundary}
        </p>
      </section>

      <SchoolQuestions locale={locale} />

      <section className="contact-band">
        <div className="container">
          <div>
            <h2>{t.demo}</h2>
            <p>{t.detail}</p>
          </div>
          <Button asChild>
            <Link href={ask}>{t.ask}</Link>
          </Button>
        </div>
      </section>
    </div>
  )
}
