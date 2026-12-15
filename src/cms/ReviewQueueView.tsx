'use client'

import Link from 'next/link'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { AlertTriangle, CheckCircle2, Clock3, ExternalLink, FileText, ImageOff, RotateCcw } from 'lucide-react'
import { formatBeijingDateTime } from '../lib/admin-format'
import { versionChanges } from '../lib/version-diff'
import { ReviewDecision } from './ReviewDecision'

type CollectionKey = 'products' | 'articles' | 'solutions' | 'cases' | 'resources' | 'home-highlights'

type Doc = {
  id: number | string
  title?: string
  _status?: string
  reviewStatus?: string
  reviewFingerprint?: string | null
  evidence?: string | null
  reviewNote?: string | null
  updatedAt?: string
  imagePath?: string
  image?: { url?: string; alt?: string } | number | string | null
  meta?: { description?: string }
  cardDescription?: string
  description?: string
  summary?: string
}

type QueueItem = Doc & { collection: CollectionKey }

const SOURCES: { key: CollectionKey; label: string; href: string }[] = [
  { key: 'products', label: '产品', href: '/admin/collections/products' },
  { key: 'articles', label: '公司新闻', href: '/admin/collections/articles' },
  { key: 'solutions', label: '解决方案', href: '/admin/collections/solutions' },
  { key: 'cases', label: '应用实践', href: '/admin/collections/cases' },

  { key: 'home-highlights', label: '首页轮播', href: '/admin/collections/home-highlights' },
]

const TABS = [
  { key: 'pending', label: '待审核' },
  { key: 'changes_requested', label: '需修改' },
] as const

function imageUrl(doc?: Doc | null) {
  if (!doc) return ''
  if (doc.image && typeof doc.image === 'object' && 'url' in doc.image) return doc.image.url || ''
  return doc.imagePath || ''
}

function summaryOf(doc?: Doc | null) {
  if (!doc) return ''
  return doc.meta?.description || doc.cardDescription || doc.description || doc.summary || ''
}

export function ReviewQueueView() {
  const [tab, setTab] = useState<'pending' | 'changes_requested'>('pending')
  const [items, setItems] = useState<QueueItem[]>([])
  const [selected, setSelected] = useState<QueueItem | null>(null)
  const [live, setLive] = useState<Doc | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async (nextTab: 'pending' | 'changes_requested') => {
    setLoading(true); setError('')
    try {
      const groups = await Promise.all(SOURCES.map(async source => {
        const params = new URLSearchParams({ limit: '50', depth: '1', sort: '-updatedAt', draft: 'true' })
        params.set('where[reviewStatus][equals]', nextTab)
        const response = await fetch(`/api/${source.key}?${params}`, { credentials: 'include', cache: 'no-store' })
        if (!response.ok) throw new Error(`${source.label}读取失败`)
        const body = await response.json() as { docs?: Doc[] }
        return (body.docs || []).map(doc => ({ ...doc, collection: source.key }))
      }))
      const next = groups.flat().sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')))
      setItems(next)
      setSelected(current => next.find(item => current && item.collection === current.collection && item.id === current.id) || next[0] || null)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : '审核队列读取失败，请刷新重试。')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { void load(tab) }, [load, tab])

  useEffect(() => {
    if (!selected) { setLive(null); return }
    setLive(null)
    let alive = true
    void fetch(`/api/${selected.collection}/${selected.id}?draft=false&depth=1`, { credentials: 'include', cache: 'no-store' })
      .then(response => response.ok ? response.json() : null)
      .then(body => { if (alive) setLive(body?._status === 'published' ? body : null) })
      .catch(() => { if (alive) setLive(null) })
    return () => { alive = false }
  }, [selected])

  const source = useMemo(() => SOURCES.find(item => item.key === selected?.collection), [selected])
  const coverPending = imageUrl(selected)
  const coverLive = imageUrl(live)
  const changes = versionChanges(live, selected).filter(change => change.field !== '_status')
  const changed = changes.map(item => item.label)

  return (
    <main className="zhz-review-page">
      <header className="zhz-page-head">
        <div>
          <p className="zhz-eyebrow">协作</p>
          <h1>审核队列</h1>
          <p className="zhz-page-desc">只看待你处理的稿件。通过后由审核员或管理员发布，退回时请写清楚要改什么。</p>
        </div>
        <Link className="zhz-admin-btn zhz-admin-btn--quiet" href="/admin/collections/audit-logs">操作记录</Link>
      </header>

      <div className="zhz-review-tabs" role="tablist">
        {TABS.map(item => (
          <button key={item.key} type="button" role="tab" aria-selected={tab === item.key}
            className={`zhz-review-tab${tab === item.key ? ' is-active' : ''}`}
            onClick={() => setTab(item.key)}>
            {item.label}
            {tab === item.key && <span>{items.length}</span>}
          </button>
        ))}
      </div>

      {error && <p className="zhz-admin-alert" role="alert">{error}</p>}

      {loading ? (
        <div className="zhz-review-empty"><Clock3 size={22} /><p>正在读取审核队列…</p></div>
      ) : items.length === 0 ? (
        <div className="zhz-review-empty">
          <CheckCircle2 size={28} />
          <h2>{tab === 'pending' ? '现在没有待审核的稿件' : '没有被退回的稿件'}</h2>
          <p>{tab === 'pending' ? '编辑提交审核后，会出现在这里。' : '审核员退回的稿件会出现在这里。'}</p>
        </div>
      ) : (
        <div className="zhz-review-layout">
          <aside className="zhz-review-list">
            <div className="zhz-review-list__head"><span>共 {items.length} 条，按更新时间排序</span><Link href="/admin/collections/products">查看全部 →</Link></div>
            {items.map(item => (
              <button key={`${item.collection}-${item.id}`} type="button"
                className={`zhz-review-item${selected?.collection === item.collection && selected?.id === item.id ? ' is-active' : ''}`}
                onClick={() => setSelected(item)}>
                <span className={`zhz-admin-status zhz-admin-status--${tab === 'pending' ? 'pending' : 'warn'}`}>{tab === 'pending' ? '待审核' : '需修改'}</span>
                <strong>{item.title || '未命名稿件'}</strong>
                <small>{SOURCES.find(source => source.key === item.collection)?.label} · 更新于 {formatBeijingDateTime(item.updatedAt)}</small>
              </button>
            ))}
          </aside>

          {selected && (
            <section className="zhz-review-detail">
              <div className="zhz-review-detail__head">
                <div>
                  <p className="zhz-eyebrow">{source?.label}</p>
                  <h2>{selected.title || '未命名稿件'}</h2>
                  <p className="zhz-muted">更新于 {formatBeijingDateTime(selected.updatedAt)} · 版本记录保留在编辑页</p>
                </div>
                <Link className="zhz-admin-btn zhz-admin-btn--quiet" href={`/admin/collections/${selected.collection}/${selected.id}`}>
                  打开编辑 <ExternalLink size={14} />
                </Link>
              </div>

              {!live ? (
                <p className="zhz-review-change"><AlertTriangle size={15} /> 这是一份新稿，客户还看不到。审核通过后可发布。</p>
              ) : changed.length > 0 ? (
                <p className="zhz-review-change"><AlertTriangle size={15} /> 本次修改了 {changed.join('、')}。发布前请确认线上版本。</p>
              ) : null}

              <div className="zhz-review-compare">
                <div>
                  <p className="zhz-review-compare__label">线上版本 <span>客户当前看到</span></p>
                  <div className="zhz-review-cover">
                    {coverLive ? <img src={coverLive} alt="" /> : <span><ImageOff size={24} />暂无封面</span>}
                  </div>
                  <h3>{live?.title || (selected._status === 'published' ? selected.title : '尚未发布')}</h3>
                  <p>{summaryOf(live) || '这条内容还没有公开版本。'}</p>
                </div>
                <div>
                  <p className="zhz-review-compare__label">待审核版本 <span>发布后才会替换</span></p>
                  <div className="zhz-review-cover">
                    {coverPending ? <img src={coverPending} alt="" /> : <span><ImageOff size={24} />暂无封面</span>}
                  </div>
                  <h3>{selected.title || '未命名稿件'}</h3>
                  <p>{summaryOf(selected) || '还没有填写摘要。'}</p>
                </div>
              </div>

              {changes.length > 0 && <details className="zhz-review-note">
                <summary>逐项核对修改（{changes.length} 处）</summary>
                {changes.map(change => <p key={change.field} style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
                  <strong>{change.label}</strong>{'\n'}线上　{change.before}{'\n'}待审　{change.after}
                </p>)}
              </details>}
              <div className="zhz-review-note"><p>资料来源与审核依据</p><span>{selected.evidence || '未填写，请退回补充。'}</span></div>
              {selected.reviewNote && (
                <div className="zhz-review-note">
                  <p>{tab === 'pending' ? '上次退回意见' : '退回意见'}</p>
                  <span>{selected.reviewNote}</span>
                </div>
              )}

              <div className="zhz-review-actions">
                {tab === 'pending'
                  ? <ReviewDecision key={selected.collection + ':' + selected.id + ':' + selected.updatedAt} updatedAt={selected.updatedAt} fingerprint={selected.reviewFingerprint} collection={selected.collection} id={selected.id} onDone={() => { setSelected(null); void load(tab) }} />
                  : <p className="zhz-review-waiting">已退回编辑修改。等编辑重新提交审核后，会回到“待审核”。</p>}
              </div>

              <p className="zhz-review-hint"><FileText size={14} /> 审核状态与发布分开：通过后还需由审核员或管理员发布。通过/退回都会记录操作日志。</p>
            </section>
          )}
        </div>
      )}
    </main>
  )
}
