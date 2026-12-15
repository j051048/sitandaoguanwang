'use client'

import { useCallback, useEffect, useState } from 'react'
import { AlertTriangle, CheckCircle2, Clock3, Globe2, LoaderCircle, Play, ShieldCheck, Wrench, XCircle } from 'lucide-react'
import { useAuth } from '@payloadcms/ui'
import { BackToWorkbench } from './BackToWorkbench'

type Check = { id: string; label: string; status: 'pass' | 'warn' | 'fail'; detail: string; suggestion?: string }
type Result = { url: string; kind: string; status: 'pass' | 'warn' | 'fail'; title: string; checkedAt: string; range: string; checks: Check[] }
type Report = { startedAt: string; finishedAt: string; durationMs: number; siteUrl: string; status: 'pass' | 'warn' | 'fail'; results: Result[]; id?: number | string; storedId?: number | string }
type AuditDoc = { id: number | string; createdAt: string; status: string; durationMs?: number; results: Result[]; user?: { email?: string } | number }

const ICON = { pass: CheckCircle2, warn: AlertTriangle, fail: XCircle }
const WORD = { pass: '正常', warn: '可优化', fail: '需关注' }

export function SeoAuditCenter() {
  const { user } = useAuth<{ role?: string }>()
  const isAdmin = user?.role === 'admin'
  const [report, setReport] = useState<Report | null>(null)
  const [history, setHistory] = useState<AuditDoc[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const isFixtureReport = (item: Pick<AuditDoc, 'results'>) => item.results?.some(result => result.url.includes('/api/seo/fixture'))

  const load = useCallback(async () => {
    const response = await fetch('/api/seo/audit', { credentials: 'include', cache: 'no-store' })
    if (!response.ok) return
    const data = await response.json() as { audits?: AuditDoc[] }
    setHistory(data.audits || [])
    const first = data.audits?.[0]
    if (first && !report) setReport({ startedAt: first.createdAt, finishedAt: first.createdAt, durationMs: first.durationMs || 0, siteUrl: '', status: first.status as Report['status'], results: first.results as Result[], id: first.id })
  }, [report])

  useEffect(() => { void load() }, [load])

  async function run(mode: 'default' | 'fixture-bad' | 'fixture-fixed' = 'default') {
    setBusy(true); setError('')
    try {
      const urls = mode === 'fixture-bad'
        ? [`${window.location.origin}/api/seo/fixture?mode=bad`]
        : mode === 'fixture-fixed' ? [`${window.location.origin}/api/seo/fixture?mode=fixed`] : undefined
      const response = await fetch('/api/seo/audit', {
        method: 'POST', credentials: 'include', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ urls }),
      })
      const data = await response.json() as Report & { error?: string }
      if (!response.ok) throw new Error(data.error || '体检未能完成，请稍后重试。')
      setReport(data)
      const refreshed = await fetch('/api/seo/audit', { credentials: 'include', cache: 'no-store' })
      if (refreshed.ok) setHistory(((await refreshed.json()) as { audits?: AuditDoc[] }).audits || [])
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : '体检未能完成，请稍后重试。')
    } finally { setBusy(false) }
  }

  const totals = report ? {
    pass: report.results.reduce((sum, result) => sum + result.checks.filter(check => check.status === 'pass').length, 0),
    warn: report.results.reduce((sum, result) => sum + result.checks.filter(check => check.status === 'warn').length, 0),
    fail: report.results.reduce((sum, result) => sum + result.checks.filter(check => check.status === 'fail').length, 0),
  } : null

  return <section className="zhz-seo">
    <BackToWorkbench />
    <header className="zhz-seo__head">
      <div>
        <p className="zhz-eyebrow">更多工具 · 网站体检</p>
        <h1>一键网站收录健康体检</h1>
        <p>自动抽查官网首页、产品页、方案页、新闻页和案例页，看看能不能被百度、必应、谷歌正常搜到，有没有打不开的链接或漏删的测试文字。日常发完重要内容后可以顺手点一下。</p>
      </div>
      <div className="zhz-seo__actions">
        <button type="button" onClick={() => void run('default')} disabled={busy}>{busy ? <LoaderCircle size={16} className="spin" /> : <Play size={16} />}{busy ? '正在体检…' : '开始一键体检'}</button>
      </div>
    </header>
    {error && <p className="zhz-seo__error" role="alert">{error}</p>}

    <div className="zhz-seo__layout">
      <aside className="zhz-seo__history">
        <h2>历史体检记录</h2>
        {history.length ? history.map(item => (
          <button
            key={item.id}
            type="button"
            onClick={() => setReport({ startedAt: item.createdAt, finishedAt: item.createdAt, durationMs: item.durationMs || 0, siteUrl: '', status: item.status as Report['status'], results: item.results as Result[], id: item.id })}
            className={`zhz-seo__history-item status-${item.status}`}
          >
            <span>{WORD[item.status as keyof typeof WORD] || item.status} · {isFixtureReport(item) ? '技术测试页' : '官网抽查'}</span>
            <b>{new Date(item.createdAt).toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai', hour12: false })}</b>
            <small>{item.durationMs ? `用时 ${(item.durationMs / 1000).toFixed(1)} 秒` : ''}</small>
          </button>
        )) : <p className="zhz-muted">还没有体检过</p>}
      </aside>

      <div className="zhz-seo__main">
        {!report ? (
          <div className="zhz-seo__empty">
            <ShieldCheck size={38} />
            <h2>还没有体检结果</h2>
            <p>点右上角「开始一键体检」，系统会自动抽查官网的首页、产品、方案、文章和案例页面，几秒钟就能出体检单。</p>
          </div>
        ) : (
          <>
            <div className={`zhz-seo__summary status-${report.status}`}>
              <div>
                <span className={`zhz-seo__badge status-${report.status}`}>{WORD[report.status]}</span>
                <h2>{isFixtureReport(report) ? '技术测试页自检' : '官网代表页面体检报告'}</h2>
                <p>共抽查 {report.results.length} 个页面 · 用时 {(report.durationMs / 1000).toFixed(1)} 秒 · {new Date(report.finishedAt).toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai', hour12: false })}</p>
              </div>
              {totals && <dl><div><dt>正常</dt><dd>{totals.pass}</dd></div><div><dt>可优化</dt><dd>{totals.warn}</dd></div><div><dt>需关注</dt><dd>{totals.fail}</dd></div></dl>}
            </div>
            <p className="zhz-seo__scope"><Clock3 size={14} />以上结果为体检时的真实网页状态，已自动存档备查。{report.siteUrl && <> 当前站点：<Globe2 size={13} />{report.siteUrl}</>}</p>
            <div className="zhz-seo__results">{report.results.map(result => {
              const Icon = ICON[result.status]
              return <details key={result.url} className={`zhz-seo__result status-${result.status}`} open>
                <summary><Icon size={19} /><div><b>{result.title}</b><span>{result.url}</span><small>{result.range}</small></div><em className={`status-${result.status}`}>{WORD[result.status]}</em></summary>
                <div className="zhz-seo__checks">{result.checks.map(check => {
                  const CheckIcon = ICON[check.status]
                  return <div key={`${result.url}-${check.id}`} className={`zhz-seo__check status-${check.status}`}><CheckIcon size={16} /><div><b>{check.label}</b><p>{check.detail}</p>{check.suggestion && check.status !== 'pass' && <small>处理建议：{check.suggestion}</small>}</div></div>
                })}</div>
              </details>
            })}</div>
          </>
        )}

        {isAdmin && (
          <details className="zhz-tech-details zhz-seo__dev">
            <summary><Wrench size={14} aria-hidden="true" /> 技术人员自检入口（日常维护无需点击）</summary>
            <p>以下两个按钮仅用于技术人员验证体检程序本身是否正常工作，不会影响官网。</p>
            <div className="zhz-seo__dev-actions">
              <button type="button" className="zhz-button-secondary" onClick={() => void run('fixture-bad')} disabled={busy}>模拟异常测试页</button>
              <button type="button" className="zhz-button-secondary" onClick={() => void run('fixture-fixed')} disabled={busy}>模拟修复测试页</button>
            </div>
          </details>
        )}
      </div>
    </div>
  </section>
}
