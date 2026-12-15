import { schoolSolutionGroups, groupCatalogHref } from '@/data/school-solution-groups'
import { selectorEnabled, selectorPath } from '@/lib/school-selector/input'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { localeHref, type Locale } from '@/lib/i18n'
import { pageMetadata } from '@/lib/metadata'
import { PageHeading } from '../site'
import './school-food-safety.css'

export const schoolGuidePath = '/support/school-kitchen'

const guide = {
  zh: {
    title: '学校食堂操作指南',
    description: '按岗位查看食材快检、菜品留样、带量食谱和安全巡更的操作步骤，以及完成后到哪里核对记录。',
    tasks: [
      ['怎么把快检结果关联到到货批次？', [
        '验收人员在「食材管理」维护供应商和库位，再到「入库台账」登记这批食材。',
        '在「库存查询」选择对应批次，点击「发起检测」。检测员到设备的「任务中心」选择这项任务并执行检测。',
        '在设备的「历史记录」上传结果，再回学校端的「检测管理 → 检测记录」核对任务和结果。']],
      ['一道菜从称重到消样，怎么留记录？', [
        '操作员在留样仪选择餐段和菜品，逐样称重，提交并打印标签。',
        '在留样柜选择留样，扫描标签后放入对应柜位并关门。在学校端的「食品留样」核对记录。',
        '到期后在柜端选择消样并扫码，核对消样时间与操作员。']],
      ['一周食谱怎么调整，家长能看到哪一版？', [
        '在「菜谱管理」维护菜品，在「标准知识库」维护食材，按供餐人群设置排餐参数。',
        '生成一周带量食谱，检查年龄组及过敏需求。调整菜品和分量后，复核营养分析与成本估算。',
        '学校审核后发布菜单。家长端查看已公示的版本，食堂保留编制与调整记录。']],
      ['怎样查一趟巡更有没有漏点？', [
        '录入人员和巡更棒编号，设置点位、顺序、最小间隔及每日趟数。',
        '每趟先刷人员卡，再按路线逐点打卡。启用手机打卡时，按现场配置提交定位和照片。',
        '到巡更看板查看已完成、完成但异常、部分完成或逾期漏检的任务，核对对应人员、点位和时间。']],
    ],
  },
  en: {
    title: 'School kitchen operating guide',
    description: 'Follow four school kitchen tasks from ingredient testing and meal sampling to weekly menus and patrols. Each workflow ends with the record to check.',
    tasks: [
      ['How do I link a test result to a delivery?', [
        'Register the supplier and storage location, then enter the ingredient batch in the stock receipt ledger.',
        'Select the batch in the stock enquiry screen and request a test. The operator selects the assigned task on the testing instrument and runs the test.',
        'Upload the result from the instrument history. Check the task and result in the school portal’s test records.']],
      ['How do I track a meal sample through disposal?', [
        'Select the meal period and dish on the sampling terminal. Weigh each sample, submit it and print its label.',
        'Select sample storage at the cabinet. Scan the label, place the sample inside and close the door. Check the school portal’s meal sample record.',
        'When retention ends, select disposal and scan the label. Verify the disposal time and operator.']],
      ['How do we revise a menu before families see it?', [
        'Maintain dishes and ingredients, then set planning parameters for the dining group.',
        'Generate the weekly menu. Review age groups and allergies, adjust dishes or quantities, and check estimated nutrients and costs.',
        'Review and publish the menu. Families see the published version while catering staff retain the planning record.']],
      ['How do I find missed patrol points?', [
        'Register staff and patrol device IDs. Set checkpoints, their order, the minimum interval and the number of rounds per day.',
        'Start each round with the staff card and record each checkpoint in order. Where mobile check-in is enabled, submit the location and on-site photo.',
        'Review completed, flagged, incomplete and overdue rounds on the patrol board. Check the operator, checkpoint and time.']],
    ],
  },
} as const

export function schoolGuideEntry(locale: Locale) {
  const { title, description } = guide[locale]
  const keywords = locale === 'en'
    ? 'school food safety school patrol menu planning operating guide ingredient testing rapid test sample retention sample cabinet label scan disposal weighed menu nutrition patrol missed check parent disclosure'
    : '学校食安 校园食品安全 食材快检 食品安全快检 智能留样 留样柜 AI智能留样仪 二合一 称重打签 扫码入柜 扫码消样 带量食谱 营养分析 家长公示 安全巡更 巡更漏检 晨检 明厨亮灶'
  const searchText = [keywords, ...Object.values(guide).flatMap(g => [g.title, g.description, ...g.tasks.flat(2)])].join(' ').normalize('NFKC').toLowerCase()
  return { title, description, searchText, href: localeHref(schoolGuidePath, locale) }
}

export function schoolGuideMetadata(locale: Locale) {
  const { title, description, href } = schoolGuideEntry(locale)
  return pageMetadata(title, description, href, '/images/school-oversight.webp', locale, { zh: schoolGuidePath, en: localeHref(schoolGuidePath, 'en') })
}

export function SchoolKitchenGuide({ locale }: { locale: Locale }) {
  const en = locale === 'en'
  const {title, description, tasks} = guide[locale]
  return <>
    <PageHeading locale={locale} title={title} description={description} crumbs={[{label: en ? 'Support' : '技术支持', href: localeHref('/support', locale)}, {label: title}]} />
    <div className="section container school-guide">
      <section id="equipment-guide">
        <h2>{en ? 'Match equipment to kitchen tasks' : '按食堂工作环节核对设备'}</h2>
        <p>{en ? 'Check staff access before work. Match incoming batches to storage records, then connect testing and meal samples. Review camera and environmental alerts separately.' : '开工前核对人员准入。收货时将批次与仓储记录对应，再关联快检与菜品留样。后厨视频和环境告警分别安排人员复核。'}</p>
        <div className="school-group-card__links">{schoolSolutionGroups.map(g => <Link key={g.key} className="text-link" href={groupCatalogHref(g, locale)}>{g[locale].name} ↗</Link>)}</div>
      </section>
      {tasks.map(([question, steps], index) => <section key={question} id={['testing', 'retention', 'menu', 'patrol'][index]}>
        <h2>{question}</h2>
        <ol>{steps.map(step => <li key={step}>{step}</li>)}</ol>
        {index === 1 && <Link className="text-link" href={localeHref('/solutions/school-food-safety', locale) + '#sample-selection'}>{en ? 'Compare cabinet, station and combined unit' : '选留样柜、留样仪，还是二合一整机？'} <ArrowUpRight size={16} /></Link>}
        {index === 2 && <figure><Image src="/images/school-nutrition-demo.webp" width={1280} height={800} sizes="(max-width: 760px) 100vw, 740px" alt={en ? 'Menu planner with daily meal quantities and nutrition estimates' : '食谱编辑器按日列出菜品和分量，并汇总营养估算'} /><figcaption>{en ? 'Weekly menu editor with demonstration data' : '一周带量食谱编辑器，图中为演示数据'}</figcaption></figure>}
        {selectorEnabled && <div><Link className="text-link" href={localeHref(selectorPath,locale)+'#guide-'+['test','sample','menu','patrol'][index]}>{en?'Check my equipment needs':'按此环节核对配置'} <ArrowUpRight size={15}/></Link></div>}
      </section>)}
      <Link className="text-link" href={localeHref('/solutions/school-food-safety', locale)}>{en ? 'Explore the school platform and equipment' : '查看校园食安平台与配套设备'} <ArrowUpRight size={17} /></Link>
    </div>
  </>
}
