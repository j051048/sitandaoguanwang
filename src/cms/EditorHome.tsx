import Link from 'next/link'
import type { AdminViewServerProps, Where } from 'payload'
import {
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  ChevronRight,
  CircleAlert,
  Clock3,
  FileText,
  HelpCircle,
  Inbox,
  LayoutList,
  Package,
  Plus,
  RotateCcw,
  SearchCheck,
  Sparkles,
} from 'lucide-react'
import { CONTENT_COLLECTIONS, filterListHref } from '../lib/admin-links'
import { beijingDateLabel, beijingGreeting, formatBeijingDateTime } from '../lib/admin-format'
import { getAnalyticsSummary } from '../lib/analytics'

type ContentRow = {
  slug: string
  label: string
  id: number | string
  title: string
  status: 'draft' | 'published'
  reviewStatus: string
  updatedAt: string
}

const REVIEW_COLLECTIONS = CONTENT_COLLECTIONS

async function count(props: AdminViewServerProps, collection: string, where: Where, draft = true) {
  try {
    const result = await props.payload.find({
      collection: collection as 'articles',
      where,
      limit: 0,
      depth: 0,
      draft,
      user: props.user,
      overrideAccess: false,
    })
    return { total: result.totalDocs, failed: false }
  } catch {
    return { total: 0, failed: true }
  }
}

async function latestContent(props: AdminViewServerProps) {
  let failed = false
  const rows: ContentRow[] = []
  await Promise.all(REVIEW_COLLECTIONS.map(async ({ slug, label }) => {
    try {
      const result = await props.payload.find({
        collection: slug as 'articles',
        sort: '-updatedAt',
        limit: 3,
        depth: 0,
        draft: true,
        user: props.user,
        overrideAccess: false,
      })
      for (const doc of result.docs) {
        rows.push({
          slug,
          label,
          id: doc.id,
          title: typeof doc.title === 'string' && doc.title.trim() ? doc.title : `未命名${label} #${doc.id}`,
          status: doc._status === 'published' ? 'published' : 'draft',
          reviewStatus: typeof doc.reviewStatus === 'string' ? doc.reviewStatus : 'draft',
          updatedAt: String(doc.updatedAt || ''),
        })
      }
    } catch {
      failed = true
    }
  }))
  rows.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  return { rows: rows.slice(0, 5), failed }
}

function statusLabel(row: ContentRow) {
  if (row.reviewStatus === 'changes_requested') return { text: '需修改', tone: 'warn' }
  if (row.reviewStatus === 'pending') return { text: '待审核', tone: 'pending' }
  if (row.status === 'published') return { text: '已发布', tone: 'ok' }
  return { text: '草稿', tone: 'draft' }
}

const QUICK_LINKS = [
  { href: '/admin/collections/products', title: '换产品封面', desc: '上传、预览、送审', icon: Package },
  { href: '/admin/collections/articles/create', title: '写一篇新闻', desc: '从空白草稿开始', icon: FileText },
  { href: '/admin/collections/inquiries', title: '跟进客户咨询', desc: '查看待联系客户', icon: Inbox },
]

export async function EditorHome(props: AdminViewServerProps) {
  if (!props.user || !props.payload) return <p className="zhz-notice">请先登录后台。</p>

  const pendingWhere = (reviewStatus: 'pending' | 'changes_requested'): Where => ({
    and: [{ _status: { equals: 'draft' } }, { reviewStatus: { equals: reviewStatus } }],
  })

  const [latest, pending, changesRequested, inquiries, publishedTotal, inquiryFailed, seoAudit, analytics] = await Promise.all([
    latestContent(props),
    Promise.all(REVIEW_COLLECTIONS.map(({ slug }) => count(props, slug, pendingWhere('pending')))),
    Promise.all(REVIEW_COLLECTIONS.map(({ slug }) => count(props, slug, pendingWhere('changes_requested')))),
    count(props, 'inquiries', { status: { equals: 'new' } }, false),
    Promise.all(CONTENT_COLLECTIONS.map(({ slug }) => count(props, slug, { _status: { equals: 'published' } }))),
    count(props, 'inquiries', { notificationStatus: { equals: 'failed' } }, false),
    (async () => {
      try {
        const result = await props.payload.find({
          collection: 'seo-audits',
          sort: '-createdAt',
          limit: 1,
          depth: 0,
          user: props.user,
          overrideAccess: false,
        })
        const audit = result.docs[0]
        return {
          failed: false,
          status: audit && typeof audit.status === 'string' ? audit.status : null,
          at: audit ? String(audit.createdAt) : null,
        }
      } catch {
        return { failed: true, status: null, at: null }
      }
    })(),
    getAnalyticsSummary(),
  ])

  const pendingTotal = pending.reduce((sum, item) => sum + item.total, 0)
  const changesTotal = changesRequested.reduce((sum, item) => sum + item.total, 0)
  const published = publishedTotal.reduce((sum, item) => sum + item.total, 0)
  const failedToLoad = latest.failed
    || pending.some(item => item.failed)
    || changesRequested.some(item => item.failed)
    || inquiries.failed
    || inquiryFailed.failed
    || seoAudit.failed

  const actions = pendingTotal + changesTotal + inquiries.total
  const name = typeof props.user.name === 'string' && props.user.name.trim() ? props.user.name : '同事'

  return (
    <section className="zhz-dash" aria-labelledby="dash-title">
      <header className="zhz-dash__head">
        <div>
          <p className="zhz-dash__date">{beijingDateLabel()}</p>
          <h1 id="dash-title">{beijingGreeting()}，{name}</h1>
          <p className="zhz-dash__lead">
            今天有 <strong>{actions}</strong> 件需要处理。先看需要你决定的，再看最近修改。
          </p>
        </div>
        <div className="zhz-dash__actions">
          <Link className="zhz-dash__ghost" href="/admin/review"><HelpCircle size={16} /> 能做什么？</Link>
          <Link className="zhz-dash__primary" href="/admin/collections/articles/create"><Plus size={16} /> 新建内容</Link>
        </div>
      </header>

      {failedToLoad && <p className="zhz-dash__notice" role="status">部分数据刚才没有读取完整，可以刷新重试；已保存的内容不会丢失。</p>}

      <div className="zhz-dash__tasks">
        <Link className="zhz-task zhz-task--review" href="/admin/review">
          <span className="zhz-task__icon"><CheckCircle2 size={20} /></span>
          <span className="zhz-task__body">
            <span className="zhz-task__label">待审核 <b>{pendingTotal}</b></span>
            <span className="zhz-task__hint">{pendingTotal ? '检查修改差异后通过或退回' : '目前没有等待审核的稿件'}</span>
            <span className="zhz-task__link">去审核 <ChevronRight size={14} /></span>
          </span>
        </Link>
        <Link className="zhz-task zhz-task--changes" href="/admin/review?status=changes_requested">
          <span className="zhz-task__icon"><RotateCcw size={20} /></span>
          <span className="zhz-task__body">
            <span className="zhz-task__label">被退回 <b>{changesTotal}</b></span>
            <span className="zhz-task__hint">{changesTotal ? '按审核意见修改后重新送审' : '没有被退回的稿件'}</span>
            <span className="zhz-task__link">去修改 <ChevronRight size={14} /></span>
          </span>
        </Link>
        <Link className="zhz-task zhz-task--inquiry" href={filterListHref('inquiries', 'status', 'new')}>
          <span className="zhz-task__icon"><Inbox size={20} /></span>
          <span className="zhz-task__body">
            <span className="zhz-task__label">新咨询 <b>{inquiries.total}</b></span>
            <span className="zhz-task__hint">{inquiries.total ? '客户已留言，请尽快联系' : '目前没有待联系客户'}</span>
            <span className="zhz-task__link">去跟进 <ChevronRight size={14} /></span>
          </span>
        </Link>
      </div>

      <div className="zhz-dash__grid">
        <section className="zhz-dash__panel zhz-dash__recent" aria-labelledby="recent-title">
          <header className="zhz-dash__panel-head">
            <div>
              <h2 id="recent-title">最近编辑</h2>
              <p>你最近动过的内容都在这里。</p>
            </div>
            <Link href="/admin/collections/products">全部内容 <ChevronRight size={14} /></Link>
          </header>
          {latest.rows.length ? (
            <ul className="zhz-recent">
              {latest.rows.map(row => {
                const state = statusLabel(row)
                return (
                  <li key={`${row.slug}-${row.id}`}>
                    <Link href={`/admin/collections/${row.slug}/${row.id}`}>
                      <span className={`zhz-recent__icon zhz-recent__icon--${row.slug}`}>
                        {row.slug === 'products' ? <Package size={18} /> : row.slug === 'articles' ? <FileText size={18} /> : <LayoutList size={18} />}
                      </span>
                      <span className="zhz-recent__body">
                        <strong>{row.title}</strong>
                        <small>{row.label} · 更新于 {formatBeijingDateTime(row.updatedAt)}</small>
                      </span>
                      <span className={`zhz-state zhz-state--${state.tone}`}>{state.text}</span>
                      <ChevronRight className="zhz-recent__chevron" size={15} />
                    </Link>
                  </li>
                )
              })}
            </ul>
          ) : <p className="zhz-dash__empty">还没有内容。点右上角“新建内容”开始。</p>}
        </section>

        <aside className="zhz-dash__side">
          <section className="zhz-dash__panel" aria-labelledby="health-title">
            <header className="zhz-dash__panel-head">
              <div><h2 id="health-title">站点状态</h2><p>{seoAudit.at ? `最近体检：${formatBeijingDateTime(seoAudit.at)}` : '自动检查站点关键项'}</p></div>
              <span className={`zhz-health-dot${failedToLoad ? ' is-warn' : ''}`} aria-label={failedToLoad ? '部分异常' : '运行正常'} />
            </header>
            <dl className="zhz-health">
              <div><dt>已发布内容</dt><dd>{published}</dd></div>
              <div><dt>待审核</dt><dd className="is-warn">{pendingTotal}</dd></div>
              <div><dt>通知失败</dt><dd className={inquiryFailed.total ? 'is-danger' : ''}>{inquiryFailed.total}</dd></div>
              <div><dt>最近体检</dt><dd>{seoAudit.status === 'fail' ? '有问题' : seoAudit.status === 'warn' ? '有提醒' : seoAudit.status ? '通过' : '未检查'}</dd></div>
            </dl>
            <Link className="zhz-dash__outline" href="/admin/seo"><SearchCheck size={15} /> 查看检查结果</Link>
          </section>

          <section className="zhz-dash__panel" aria-labelledby="quick-title">
            <header className="zhz-dash__panel-head"><div><h2 id="quick-title">快捷开始</h2><p>最常用的三件事。</p></div></header>
            <ul className="zhz-quick">
              {QUICK_LINKS.map(({ href, title, desc, icon: Icon }) => (
                <li key={href}>
                  <Link href={href}><Icon size={17} /><span><strong>{title}</strong><small>{desc}</small></span><ChevronRight size={14} /></Link>
                </li>
              ))}
            </ul>
          </section>

          <section className="zhz-dash__panel" aria-labelledby="insight-title">
            <header className="zhz-dash__panel-head">
              <div><h2 id="insight-title"><BarChart3 size={16} /> 访问数据</h2><p>{analytics.configured ? `最近 7 天 · ${analytics.provider === 'umami' ? 'Umami' : 'Plausible'}` : '接入统计后显示真实访问数据'}</p></div>
              {analytics.configured && <Link href="/admin">查看配置 <ChevronRight size={14} /></Link>}
            </header>
            {analytics.configured && analytics.ok ? (
              <div className="zhz-insight">
                <div><strong>{analytics.visitors}</strong><span>访客</span></div>
                <div><strong>{analytics.pageviews}</strong><span>浏览</span></div>
              </div>
            ) : (
              <p className="zhz-dash__empty">尚未接入访问统计。配置 `ANALYTICS_PROVIDER` 等环境变量后，这里会显示最近 7 天数据。</p>
            )}
          </section>
        </aside>

        <section className="zhz-dash__panel zhz-dash__watch" aria-labelledby="watch-title">
          <header className="zhz-dash__panel-head">
            <div><h2 id="watch-title">需要留意</h2><p>系统发现、需要人工确认的项目。</p></div>
          </header>
          <ul className="zhz-watch">
            {inquiryFailed.total > 0 && (
              <li><CircleAlert size={16} /><span><strong>{inquiryFailed.total} 条咨询通知未送达</strong><small>客户留言已入库，仍可正常回访；可在咨询列表查看。</small></span><Link href={filterListHref('inquiries', 'notificationStatus', 'failed')}>查看</Link></li>
            )}
            {changesTotal > 0 && (
              <li><Clock3 size={16} /><span><strong>{changesTotal} 篇稿件等待修改</strong><small>审核员已写清退回原因，编辑可继续处理。</small></span><Link href="/admin/review?status=changes_requested">查看</Link></li>
            )}
            {!inquiryFailed.total && !changesTotal && (
              <li><CheckCircle2 size={16} /><span><strong>暂时没有需要特别处理的事项</strong><small>有新提醒时会出现在这里。</small></span></li>
            )}
          </ul>
        </section>

        <section className="zhz-dash__panel zhz-dash__tips" aria-labelledby="tips-title">
          <header className="zhz-dash__panel-head"><div><h2 id="tips-title"><Sparkles size={16} /> 编辑小提示</h2><p>两名内勤最容易问的三件事。</p></div></header>
          <ul className="zhz-tips">
            <li><strong>换封面不会立刻影响客户</strong><span>先保存草稿；送出审核并发布后，官网才换图。</span></li>
            <li><strong>英文站回退中文</strong><span>英文未补全时，海外客户会看到中文原稿。</span></li>
            <li><strong>不确定就先存草稿</strong><span>自动保存会保留版本，不会直接改线上内容。</span></li>
          </ul>
        </section>
      </div>
    </section>
  )
}
