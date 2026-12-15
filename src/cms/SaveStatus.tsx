'use client'

import { useEffect, useState } from 'react'
import {
  useDocumentInfo, useForm, useFormFields, useFormInitializing, useFormModified, useFormProcessing,
} from '@payloadcms/ui'
import { AlertCircle, AlertTriangle, CheckCircle2, ChevronDown, Loader2 } from 'lucide-react'
import { versionChanges } from '@/lib/version-diff'
import { conflictedDrafts, releaseConflict, subscribeDraftVersions } from '@/lib/draft-version'

const formatter = new Intl.DateTimeFormat('zh-CN', {
  timeZone: 'Asia/Shanghai',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false,
})

const FIELD_LABELS: Record<string, string> = {
  title: '标题', description: '一句话简介', image: '封面图片', category: '分类', publishedDate: '显示日期',
  model: '产品型号', parameters: '技术参数', sections: '正文', gallery: '现场照片', file: '下载文件',
  featured: '首页展示', sortOrder: '展示顺序', publishAt: '预约发布时间', consent: '隐私同意',
}
function labelOf(path: string) {
  const key = path.split('.').filter(Boolean).pop() || path
  return FIELD_LABELS[key] || key
}

function focusField(path: string) {
  const direct = document.getElementById(`field-${path}`)
  const parts = path.split('.')
  const container = direct || document.getElementById(`field-${parts[0]}`)
  if (!container) return
  container.scrollIntoView({ behavior: 'smooth', block: 'center' })
  const input = container.querySelector<HTMLElement>('input, textarea, select, button[type="button"], [role="combobox"]')
  window.setTimeout(() => (input || container).focus({ preventScroll: true }), 260)
}

export function SaveStatus() {
  const { lastUpdateTime, savedDocumentData, collectionSlug, id } = useDocumentInfo()
  const processing = useFormProcessing()
  const modified = useFormModified()
  const initializing = useFormInitializing()
  const { submit, reset, getData } = useForm()
  const [undoing, setUndoing] = useState(false)
  const [open, setOpen] = useState(false)
  const [compared, setCompared] = useState<{ path: string; version: string; changes: ReturnType<typeof versionChanges> }>()
  const [resolving, setResolving] = useState(false)
  const [resolveError, setResolveError] = useState('')
  const path = collectionSlug && id ? `/api/${collectionSlug}/${id}` : ''
  const [conflicted, setConflicted] = useState(false)

  // A03：别人改过这份稿件后，本页停止自动保存并给出可操作的下一步。
  useEffect(() => {
    if (!path) return
    const sync = () => {
      const blocked = conflictedDrafts.has(path)
      if (!blocked) setCompared(undefined)
      setConflicted(blocked)
    }
    sync()
    return subscribeDraftVersions(sync)
  }, [path])

  const issues = useFormFields(([fields]) =>
    Object.entries(fields)
      .filter(([, field]) => Boolean(field.errorMessage))
      .map(([fieldPath, field]) => ({ path: fieldPath, label: labelOf(fieldPath), message: String(field.errorMessage) })),
  )
  const errorCount = issues.length
  const savedAt = lastUpdateTime || (savedDocumentData?.updatedAt ? new Date(String(savedDocumentData.updatedAt)).getTime() : 0)

  let state: 'loading' | 'saving' | 'dirty' | 'saved' | 'new' = 'new'
  let label = '草稿尚未保存'
  if (initializing) { state = 'loading'; label = '正在打开…' }
  else if (processing) { state = 'saving'; label = '正在保存…' }
  else if (modified) { state = 'dirty'; label = conflicted ? '已暂停自动保存，等待你确认' : '正在自动保存草稿…' }
  else if (savedAt) { state = 'saved'; label = `已自动保存 ${formatter.format(new Date(savedAt))}` }

  /**
   * 保留本页输入并接受服务器上的最新版本号，然后重新提交。
   * 覆盖是有提示、由人确认的动作，不会在自动保存里悄悄发生。
   */
  async function reapply() {
    if (!path || resolving) return
    setResolving(true)
    setResolveError('')
    try {
      const response = await fetch(`${path}?draft=true&depth=0`, { credentials: 'same-origin', cache: 'no-store' })
      const body = await response.json().catch(() => null)
      const version = body?.updatedAt ?? body?.doc?.updatedAt
      if (!response.ok || typeof version !== 'string' || !version) throw new Error('read failed')
      const changes = versionChanges(body.doc ?? body, getData())
      if (compared?.path !== path || compared.version !== version || JSON.stringify(compared.changes) !== JSON.stringify(changes)) {
        if (compared) setResolveError('内容再次变化，请重新核对后确认。')
        setCompared({ path, version, changes })
        return
      }
      // Pin the version actually reviewed. A write racing this read is rejected by the server.
      releaseConflict(path, compared.version)
      await submit({ action: path + '?draft=true&depth=0', method: 'PATCH', overrides: { _status: 'draft' } })
    } catch {
      setResolveError('没有读到服务器上的最新版本，请稍后重试，或刷新页面重新打开这条内容。')
    } finally {
      setResolving(false)
    }
  }

  /**
   * A05：撤掉本页还没保存的修改。只把表单退回服务器上最新的草稿，
   * 不发写请求，也不影响别人的版本。
   */
  async function undoUnsaved() {
    if (!path || undoing) return
    if (!window.confirm('撤销本页还没保存的修改，回到服务器上最新的草稿？\n\n这一步不会发写请求，也不会影响别人的内容。')) return
    setUndoing(true)
    try {
      const response = await fetch(`${path}?draft=true&depth=0`, { credentials: 'same-origin', cache: 'no-store' })
      const body = await response.json().catch(() => null)
      const doc = body?.doc ?? body
      if (!response.ok || !doc || typeof doc !== 'object') throw new Error('read failed')
      await reset(doc)
    } catch {
      setResolveError('没有读到最新草稿，请稍后重试或刷新页面。')
    } finally {
      setUndoing(false)
    }
  }

  return (
    <div className={`zhz-save-status-wrap${errorCount ? ' zhz-save-status-wrap--has-issues' : ''}`}>
      <span className={`zhz-save-state zhz-save-state--${state}`} role="status" aria-live="polite" title={savedAt ? `上次保存时间（北京时间）：${new Date(savedAt).toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai', hour12: false })}` : undefined}>
        {state === 'saving' || state === 'dirty' || state === 'loading'
          ? <Loader2 size={14} className="zhz-save-state__spin" aria-hidden="true" />
          : <CheckCircle2 size={14} aria-hidden="true" />}
        <span>{label}</span>
      </span>
      {modified && !conflicted && !processing && path && (
        <button type="button" className="zhz-save-undo" onClick={() => { void undoUnsaved() }} disabled={undoing}>
          {undoing ? '正在撤销…' : '撤销未保存修改'}
        </button>
      )}
      {conflicted && (
        <div className="zhz-save-conflict" role="alert">
          <div className="zhz-save-conflict__text">
            <AlertTriangle size={14} aria-hidden="true" />
            <span>
              这条内容刚被别人改过。你在这个页面写的内容还在，<strong>没有覆盖对方</strong>，自动保存已暂停。
              请先核对服务器与本页的差异。
            </span>
          </div>
          {compared?.path === path && <div style={{ maxHeight: '35vh', overflow: 'auto', overflowWrap: 'anywhere' }}>
            <strong>服务器 → 本页将保存的内容</strong>
            {compared.changes.length ? compared.changes.map((c, i) => <p key={i}>{c.label}：{c.before || '空'} → {c.after || '空'}</p>) : <p>常用字段无差异，请检查其他设置。</p>}
          </div>}
          <div className="zhz-save-conflict__actions">
            <button type="button" className="zhz-save-conflict__button" onClick={() => { void reapply() }} disabled={resolving}>
              {resolving ? '正在处理…' : compared?.path === path ? '确认以本页内容重新保存' : '核对最新差异'}
            </button>
            <button type="button" className="zhz-save-conflict__button zhz-save-conflict__button--ghost" onClick={() => window.location.reload()}>
              放弃本页修改并刷新
            </button>
          </div>
          {resolveError && <p className="zhz-save-conflict__error">{resolveError}</p>}
        </div>
      )}
      {errorCount > 0 && (
        <div className="zhz-save-issues">
          <button
            type="button"
            className="zhz-save-issues__trigger"
            aria-expanded={open}
            aria-controls="zhz-save-issues-panel"
            onClick={() => setOpen(value => !value)}
          >
            <AlertCircle size={14} aria-hidden="true" />
            {errorCount} 处需要处理
            <ChevronDown size={13} aria-hidden="true" className={open ? 'zhz-save-issues__chevron--open' : undefined} />
          </button>
          {open && (
            <div className="zhz-save-issues__panel" id="zhz-save-issues-panel">
              <p>草稿本身已自动保存，下面是发布前还需要补全的字段。点击可跳到对应位置。</p>
              <ul>
                {issues.map(issue => (
                  <li key={issue.path}>
                    <button type="button" onClick={() => focusField(issue.path)}>
                      <strong>{issue.label}</strong>
                      <span>{issue.message}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
