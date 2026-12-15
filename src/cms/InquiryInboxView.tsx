'use client'

import Link from 'next/link'
import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowUpRight, CheckCircle2, Inbox, Mail, Phone, Search, Send, UserRound } from 'lucide-react'
import { formatBeijingDateTime } from '../lib/admin-format'

import { InquiryDetails, inquiryPreview, type InquiryContent } from './InquiryDetails'

type Inquiry = InquiryContent & {
  id: number | string
  duplicateCount?: number
  reference?: string
  name?: string
  contact?: string
  organization?: string
  intent?: string
  sourcePage?: string
  status?: 'new' | 'working' | 'done'
  notes?: string
  followUpAt?: string | null
  outcome?: string | null
  owner?: { id: number | string; name?: string; email?: string } | number | null
  lead?: { id: number | string; reference?: string } | number | null
  notificationStatus?: string
  createdAt?: string
}

const TABS = [
  { key: 'all', label: '全部' },
  { key: 'new', label: '待跟进' },
  { key: 'working', label: '跟进中' },
  { key: 'due', label: '待回访' },
  { key: 'done', label: '已完成' },
] as const

const STATUS_LABEL = { new: '待跟进', working: '跟进中', done: '已完成' }
const INTENT_LABEL: Record<string, string> = { solution: '行业解决方案', product: '产品选型与配置', support: '技术支持' }

async function adminToken() {
  const response = await fetch('/api/users/me', { credentials: 'include', cache: 'no-store' })
  const body = await response.json() as { token?: string }
  return body.token || ''
}

function due(item: Inquiry, now: number) {
  return (item.status === 'new' || item.status === 'working') && item.outcome !== 'invalid' &&
    Boolean(item.followUpAt && Date.parse(item.followUpAt) <= now)
}

export function InquiryInboxView() {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30_000)
    return () => clearInterval(timer)
  }, [])
  const [items, setItems] = useState<Inquiry[]>([])
  const [totalDocs, setTotalDocs] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [page, setPage] = useState(1)
  const [counts, setCounts] = useState({ all: 0, new: 0, working: 0, due: 0, done: 0 })
  const [tab, setTab] = useState<typeof TABS[number]['key']>('all')
  const [query, setQuery] = useState('')
  const [applied, setApplied] = useState('')
  const [loading, setLoading] = useState(true)
  const [active, setActive] = useState<Inquiry | null>(null)
  const [selected, setSelected] = useState<Inquiry | null>(null)
  const [draftStatus, setDraftStatus] = useState<'new' | 'working' | 'done'>('new')
  const [notes, setNotes] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const requestRef = useRef(0)

  const load = useCallback(async (nextPage: number, nextTab: string, nextQuery: string) => {
    const id = requestRef.current + 1
    requestRef.current = id
    setLoading(true)
    setError('')
    try {
      const params = new URLSearchParams({ tab: nextTab, page: String(nextPage), q: nextQuery })
      const response = await fetch('/api/admin/inquiries?' + params.toString(), { credentials: 'include', cache: 'no-store' })
      const body = await response.json().catch(() => ({})) as {
        docs?: Inquiry[]
        totalDocs?: number
        totalPages?: number
        page?: number
        counts?: typeof counts
        error?: string
      }
      if (id !== requestRef.current) return
      if (!response.ok) throw new Error(body.error || '咨询读取失败，请刷新重试。')
      const docs = body.docs || []
      setItems(docs)
      setTotalDocs(Number(body.totalDocs) || 0)
      setTotalPages(Math.max(1, Number(body.totalPages) || 1))
      setPage(Number(body.page) || nextPage)
      if (body.counts) setCounts(body.counts)
      setNow(Date.now())
      setActive(current => docs.find(item => current && item.id === current.id) || docs[0] || null)
    } catch (cause) {
      if (id === requestRef.current) setError(cause instanceof Error ? cause.message : '咨询读取失败，请刷新重试。')
    } finally {
      if (id === requestRef.current) setLoading(false)
    }
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => setApplied(query.trim()), 350)
    return () => clearTimeout(timer)
  }, [query])

  useEffect(() => { void load(1, tab, applied) }, [tab, applied, load])

  useEffect(() => {
    setSelected(null)
    if (!active) return
    const controller = new AbortController()
    const { signal } = controller
    void fetch('/api/inquiries/' + active.id + '?depth=0', { credentials: 'include', cache: 'no-store', signal })
      .then(async response => {
        if (!response.ok) throw new Error()
        const detail: Inquiry = await response.json()
        if (!signal.aborted && detail.id === active.id) setSelected(detail)
      })
      .catch(() => {
        if (!signal.aborted) {
          setActive(null)
          setError('咨询详情暂时无法读取，请重新选择这条咨询。')
        }
      })
    return () => controller.abort()
  }, [active])

  useEffect(() => {
    setDraftStatus(selected?.status || 'new')
    setNotes(selected?.notes || '')
  }, [selected])

  function go(nextPage: number) {
    if (nextPage < 1 || nextPage > totalPages || nextPage === page || loading) return
    setActive(null)
    void load(nextPage, tab, applied)
  }

  const sameContactCount = active?.duplicateCount ?? 0

  async function save() {
    if (!selected) return
    setBusy(true); setError(''); setNotice('')
    try {
      const token = await adminToken()
      const response = await fetch('/api/inquiries/action', {
        method: 'POST', credentials: 'include',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ id: selected.id, status: draftStatus, notes }),
      })
      const body = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(body.error || '保存失败，请稍后再试。')
      await load(page, tab, applied)
      setNotice('跟进状态已保存。')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : '保存失败。')
    } finally {
      setBusy(false)
    }
  }

  async function convert() {
    if (!selected) return
    setBusy(true); setError(''); setNotice('')
    try {
      const token = await adminToken()
      const response = await fetch('/api/leads/convert', {
        method: 'POST', credentials: 'include',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ inquiryId: selected.id }),
      })
      const body = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(body.error || '转入失败，请稍后再试。')
      setNotice(body.existing ? `这条咨询已在线索池中：${body.reference}` : `已转入线索池：${body.reference}`)
      await load(page, tab, applied)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : '转入失败。')
    } finally {
      setBusy(false)
    }
  }

  const lead = typeof selected?.lead === 'number' ? { id: selected.lead, reference: '' } : selected?.lead

  return (
    <main className="zhz-inquiry-page">
      <header className="zhz-page-head">
        <div>
          <p className="zhz-eyebrow">协作</p>
          <h1>客户咨询</h1>
          <p className="zhz-page-desc">客户在官网留下的联系方式，按时间倒序。先看需求，再定负责人和下一步。</p>
        </div>
        <Link className="zhz-admin-btn zhz-admin-btn--quiet" href="/admin/collections/leads">打开线索池</Link>
      </header>

      <div className="zhz-inquiry-tabs" role="tablist">
        {TABS.map(item => (
          <button key={item.key} type="button" role="tab" aria-selected={tab === item.key}
            className={`zhz-review-tab${tab === item.key ? ' is-active' : ''}`} onClick={() => setTab(item.key)}>
            {item.label}<span>{counts[item.key]}</span>
          </button>
        ))}
      </div>

      <div className="zhz-inquiry-toolbar">
        <label className="zhz-admin-search"><Search size={15} /><input value={query} onChange={event => setQuery(event.target.value)} placeholder="搜索编号、姓名、单位或需求" /></label>
      </div>

      {error && <p className="zhz-admin-alert" role="alert">{error}</p>}
      {loading && items.length > 0 && <p className="zhz-review-hint" role="status">正在更新列表…</p>}

      {loading && items.length === 0 ? (
        <p className="zhz-review-hint" role="status">正在读取咨询…</p>
      ) : items.length === 0 ? (
        <div className="zhz-review-empty"><Inbox size={28} /><h2>当前筛选没有咨询</h2><p>{applied || tab !== 'all' ? '换个关键词或切换到「全部」看看。' : '官网表单提交后，会出现在这里。'}</p></div>
      ) : (
        <div className="zhz-inquiry-layout">
          <aside className="zhz-inquiry-list">
            <div className="zhz-review-list__head"><span>共 {totalDocs} 条</span><span>按提交时间</span></div>
            {items.map(item => (
              <button key={item.id} type="button" className={`zhz-inquiry-item${active?.id === item.id ? ' is-active' : ''}`} onClick={() => { setActive(item); setNotice('') }}>
                <span className={`zhz-inquiry-dot zhz-inquiry-dot--${item.status || 'new'}`} aria-hidden="true" />
                <span className="zhz-inquiry-item__body">
                  <strong>{item.name || '未署名'} <em>{STATUS_LABEL[item.status || 'new']}</em></strong>
                  <small>{inquiryPreview(item)}</small>
                  <small>{item.reference} · {formatBeijingDateTime(item.createdAt)}</small>
                </span>
              </button>
            ))}
            <div className="zhz-inquiry-pager">
              <button type="button" className="zhz-admin-btn zhz-admin-btn--quiet" onClick={() => go(page - 1)} disabled={page <= 1 || loading}>上一页</button>
              <span className="zhz-muted">第 {page} / {totalPages} 页 · 共 {totalDocs} 条</span>
              <button type="button" className="zhz-admin-btn zhz-admin-btn--quiet" onClick={() => go(page + 1)} disabled={page >= totalPages || loading}>下一页</button>
            </div>
          </aside>

          {!selected && <p className="zhz-review-hint">{active ? '正在读取咨询详情…' : '请选择一条查询结果查看咨询详情。'}</p>}
          {selected && (
            <section className="zhz-inquiry-detail">
              <div className="zhz-review-detail__head">
                <div>
                  <p className="zhz-eyebrow">{selected.reference}</p>
                  <h2>{selected.name || '未署名客户'}</h2>
                  <p className="zhz-muted">{formatBeijingDateTime(selected.createdAt)} · {INTENT_LABEL[selected.intent || ''] || '需求咨询'}</p>
                </div>
                <div className="zhz-inquiry-actions">
                  {lead ? <Link className="zhz-admin-btn zhz-admin-btn--quiet" href={`/admin/collections/leads/${lead.id}`}>线索 {lead.reference || ''}</Link> : (
                    <button type="button" className="zhz-admin-btn zhz-admin-btn--quiet" onClick={() => void convert()} disabled={busy}><Send size={14} /> {selected.selectorBrief ? '确认有效并转为线索' : '转为线索'}</button>
                  )}
                </div>
              </div>

              <div className="zhz-inquiry-contact">
                {selected.contact?.includes('@')
                  ? <a href={`mailto:${selected.contact}`}><Mail size={15} /> {selected.contact}</a>
                  : <a href={`tel:${selected.contact || ''}`}><Phone size={15} /> {selected.contact || '未留联系方式'}</a>}
                {selected.organization && <span><UserRound size={15} /> {selected.organization}</span>}

              </div>

              {sameContactCount > 0 && <p className="zhz-review-hint">同一联系方式另有 {sameContactCount} 条咨询，已各自保留。{' '}
                <button type="button" onClick={() => { setTab('all'); setQuery(selected.contact || '') }}>查看相关咨询</button>
              </p>}
              <p className="zhz-review-hint">
                {selected.followUpAt && <span>{due(selected, now) ? '已到回访时间' : '回访安排'} · {formatBeijingDateTime(selected.followUpAt)}　</span>}
                <Link href={`/admin/collections/inquiries/${selected.id}`}>安排回访与填写处理结果</Link>
              </p>
              <div className="zhz-inquiry-message">
                <InquiryDetails key={selected.id} row={selected} />
                {selected.sourcePage?.startsWith('/') && !selected.sourcePage.startsWith('//') && !selected.sourcePage.includes('\\') && <a href={selected.sourcePage} target="_blank" rel="noreferrer">来源页面 <ArrowUpRight size={13} /></a>}
              </div>

              <div className="zhz-inquiry-followup">
                <div className="zhz-inquiry-status" role="group" aria-label="跟进状态">
                  {(['new', 'working', 'done'] as const).map(value => (
                    <button key={value} type="button" className={draftStatus === value ? 'is-active' : ''} onClick={() => setDraftStatus(value)}>{STATUS_LABEL[value]}</button>
                  ))}
                </div>
                <label>
                  <span>跟进记录</span>
                  <textarea value={notes} onChange={event => setNotes(event.target.value)} rows={4} placeholder="例如：已电话联系，客户想了解 FD-F-Pro 的现场配置，约周三发方案。" />
                </label>
                <div className="zhz-inquiry-save">
                  {notice && <span role="status"><CheckCircle2 size={14} /> {notice}</span>}
                  <button type="button" className="zhz-admin-btn zhz-admin-btn--primary" onClick={() => void save()} disabled={busy}>
                    {busy ? '正在保存…' : '保存跟进'}
                  </button>
                </div>
              </div>

              <p className="zhz-review-hint">客户联系方式只对后台员工可见；导出和对外使用需遵守隐私声明。</p>
            </section>
          )}
        </div>
      )}
    </main>
  )
}
