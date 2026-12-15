import { headers } from 'next/headers'
import { getPayload } from 'payload'
import config from '@payload-config'
import { Link } from '@payloadcms/ui'
import { analyticsOverview, parseAnalyticsFilters } from '@/lib/analytics-aggregate'

export const metadata = { title: '经营数据' }

function card(label: string, value: string, hint: string) {
  return <div className="zhz-metric">
    <span>{label}</span>
    <strong>{value}</strong>
    <small>{hint}</small>
  </div>
}

function hours(value: number | null) {
  if (value === null) return '暂无数据'
  return value < 1 ? `${Math.round(value * 60)} 分钟` : `${value} 小时`
}

function list(rows: { key: string; count: number }[], empty: string) {
  if (rows.length === 0) return <p>{empty}</p>
  return <ul>{rows.map(row => <li key={row.key}><span>{row.key}</span><strong>{row.count}</strong></li>)}</ul>
}

const RANGES = [{ days: '7', label: '近 7 天' }, { days: '30', label: '近 30 天' }, { days: '90', label: '近 90 天' }]
const MODES = ['', 'general', 'demo', 'quote', 'device', 'plan']
const MODE_LABELS: Record<string, string> = { '': '全部入口', general: '通用咨询', demo: '预约演示', quote: '询价', device: '设备接入', plan: '留样方案' }
const SOURCE_PAGES = ['', '/', '/solutions/school-food-safety', '/solutions/school-food-safety/selector', '/support/school-kitchen', '/products', '/contact']

/**
 * D06：经营数据改为权限受控的数据库聚合。
 * 访问统计、搜索词与 AI 引荐在分析服务未配置时保持“暂无足够数据”，不推断。
 */
export async function AnalyticsPage({
  searchParams,
}: {
  searchParams?: Promise<{ days?: string; mode?: string; sourcePage?: string }>
}) {
  const payload = await getPayload({ config })
  const auth = await payload.auth({ headers: await headers() })
  const params = (await searchParams) ?? {}
  const filters = parseAnalyticsFilters(params)
  const canSee = Boolean(auth.user)
  const data = canSee ? await analyticsOverview(filters) : null
  const query = (next: { days?: string; mode?: string; sourcePage?: string }) => {
    const search = new URLSearchParams()
    const days = next.days ?? String(filters.days)
    if (days !== '30') search.set('days', days)
    const mode = next.mode ?? filters.mode
    if (mode) search.set('mode', mode)
    const sourcePage = next.sourcePage ?? filters.sourcePage
    if (sourcePage) search.set('sourcePage', sourcePage)
    const text = search.toString()
    return text ? `?${text}` : ''
  }

  return <div className="zhz-analytics">
    <header className="zhz-analytics__head">
      <div>
        <p className="zhz-analytics__eyebrow">经营数据</p>
        <h1>咨询与跟进</h1>
      </div>
      <span>按北京时间分桶；分母为筛选窗口内全部已登记咨询。访客、搜索词与 AI 引荐需分析服务配置后显示。</span>
    </header>

    <nav className="zhz-analytics__filters" aria-label="统计范围">
      <div role="group" aria-label="时间范围">
        {RANGES.map(range => <Link key={range.days} href={`/admin/analytics${query({ days: range.days })}`} className={String(filters.days) === range.days ? 'is-active' : undefined}>{range.label}</Link>)}
      </div>
      <div role="group" aria-label="咨询入口">
        {MODES.map(mode => <Link key={mode || 'all'} href={`/admin/analytics${query({ mode })}`} className={(filters.mode ?? '') === mode ? 'is-active' : undefined}>{MODE_LABELS[mode]}</Link>)}
      </div>
      <div role="group" aria-label="来源页面">
        {SOURCE_PAGES.map(page => <Link key={page || 'all'} href={`/admin/analytics${query({ sourcePage: page })}`} className={(filters.sourcePage ?? '') === page ? 'is-active' : undefined}>{page || '全部页面'}</Link>)}
      </div>
    </nav>

    {!canSee || !data ? <p className="zhz-analytics__empty">没有权限查看经营数据，或统计暂时不可用。</p> : <>
      <section className="zhz-metrics" aria-label="咨询概览">
        {card('窗口内咨询', String(data.total), `近 ${data.windowDays} 天（北京时间）`)}
        {card('今日咨询', String(data.today), '北京时间今日 0 点起')}
        {card('本月咨询', String(data.thisMonth), '本月 1 日起')}
        {card('待跟进', String(data.pending), '状态为「待跟进」')}
        {card('跟进中', String(data.following), '状态为「跟进中」')}
        {card('已完成', String(data.done), '状态为「已完成」')}
        {card('无效', String(data.invalid), '跟进结果为「无效」，不计入转线索')}
        {card('平均首次跟进', hours(data.averageFirstFollowHours), '从咨询创建到首次跟进')}
      </section>

      <div className="zhz-analytics__grid">
        <section className="zhz-analytics__panel">
          <h2>选型与转化</h2>
          <ul>
            <li><span>选型页咨询</span><strong>{data.selectorPage}</strong></li>
            <li><span>人工转为线索（排除无效）</span><strong>{data.qualified}</strong></li>
            <li><span>重复联系方式（只统计不合并）</span><strong>{data.duplicateContacts}</strong></li>
          </ul>
          <p>选型完成率与有效咨询率需要会话归因，当前数据不足，暂不展示比例。</p>
        </section>
        <section className="zhz-analytics__panel">
          <h2>咨询入口</h2>
          {list(data.byMode, '窗口内还没有可统计的咨询。')}
        </section>
        <section className="zhz-analytics__panel">
          <h2>来源页面</h2>
          {list(data.bySource, '窗口内还没有可统计的来源。')}
          <p>未知来源 {data.unknownSource} 条，首页直达 {data.directSource} 条；不推测外部来源。</p>
        </section>
        <section className="zhz-analytics__panel">
          <h2>每日新增</h2>
          {list(data.byDay, '窗口内没有新增咨询。')}
        </section>
        <section className="zhz-analytics__panel">
          <h2>访客与搜索</h2>
          <p>分析服务未配置或暂无足够数据。配置分析服务后，这里会显示真实访客、浏览量；搜索词只统计经脱敏且允许统计的类别。</p>
        </section>
        <section className="zhz-analytics__panel">
          <h2>AI 引荐</h2>
          <p>暂无足够数据。AI 引荐只用可确认的来源；未接入前不展示推测值。</p>
        </section>
      </div>
    </>}
  </div>
}

export default AnalyticsPage
