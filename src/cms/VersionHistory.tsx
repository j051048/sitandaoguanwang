'use client'

import { useDocumentInfo, useFormModified, useFormProcessing } from '@payloadcms/ui'
import { useCallback, useEffect, useState } from 'react'
import { PUBLISH_COLLECTIONS } from '../lib/publish-collections'
import { draftVersions, conflictedDrafts } from '@/lib/draft-version'
import type { VersionChange } from '../lib/version-diff'

type VersionRow = {
  id: string
  updatedAt: string
  status: string
  title: string
  model: string
}

function when(value: string) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString('zh-CN', { hour12: false })
}

/**
 * Shows previously saved versions of the product being edited. Comparing is a
 * server-side, read-only operation; restoring writes a new draft and never
 * replaces the published page until someone publishes again.
 */
function thumbNote(media: Record<string, { url: string; alt: string }>, id?: number) {
  if (!id) return '无图片'
  const item = media[String(id)]
  return item?.alt ? `媒体 #${id}（${item.alt}）` : `媒体 #${id}`
}

function MediaThumb({ media, id }: { media: Record<string, { url: string; alt: string }>, id?: number }) {
  if (!id) return <span className="zhz-version-history__thumb zhz-version-history__thumb--empty">无</span>
  const item = media[String(id)]
  if (!item?.url) return <span className="zhz-version-history__thumb zhz-version-history__thumb--empty">#{id}</span>
  return <img className="zhz-version-history__thumb" src={item.url} alt={item.alt || `媒体 #${id}`} width={56} height={42} loading="lazy" />
}

export function VersionHistory() {
  const { id, collectionSlug, initialData, savedDocumentData } = useDocumentInfo()
  const supported = PUBLISH_COLLECTIONS.some(key => key === collectionSlug)
  const modified = useFormModified()
  const processing = useFormProcessing()
  const [preview, setPreview] = useState<{ id: string; updatedAt: string }>()
  const stamp = savedDocumentData?.updatedAt ?? initialData?.updatedAt
  useEffect(() => {
    if (supported && id && stamp) {
      const path = '/api/' + collectionSlug + '/' + id
      if (!conflictedDrafts.has(path)) draftVersions.set(path, String(stamp))
      return () => { if (!conflictedDrafts.has(path)) draftVersions.delete(path) }
    }
  }, [collectionSlug, id, stamp, supported])
  const [rows, setRows] = useState<VersionRow[]>([])
  const [state, setState] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle')
  const [changes, setChanges] = useState<VersionChange[] | null>(null)
  const [comparing, setComparing] = useState('')
  const [media, setMedia] = useState<Record<string, { url: string; alt: string }>>({})
  const [restoring, setRestoring] = useState('')
  const [message, setMessage] = useState('')

  const load = useCallback(async () => {
    if (!id) return
    setState('loading')
    try {
      const response = await fetch(`/api/admin/versions?collection=${collectionSlug}&id=${id}`, { credentials: 'include', cache: 'no-store' })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(data?.error || '读取失败')
      setRows(Array.isArray(data.versions) ? data.versions : [])
      setState('ready')
    } catch {
      setState('error')
    }
  }, [collectionSlug, id])

  useEffect(() => { if (supported && id) void load() }, [supported, id, load, stamp])

  if (!supported || !id) return null

  async function compare(versionId: string) {
    setPreview(undefined)
    setChanges(null)
    setComparing(versionId)
    setMessage('')
    try {
      const response = await fetch(`/api/admin/versions?collection=${collectionSlug}&id=${id}&versionId=${versionId}`, { credentials: 'include', cache: 'no-store' })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(data?.error || '对比失败')
      setPreview({ id: versionId, updatedAt: data.updatedAt })
      setChanges(Array.isArray(data.changes) ? data.changes : [])
      setMedia(data && typeof data.media === 'object' && data.media ? data.media : {})
    } catch {
      setMessage('差异读取失败，请稍后重试。')
    } finally {
      setComparing('')
    }
  }

  async function restore(versionId: string) {
    if (modified || processing || preview?.id !== versionId) return
    if (!window.confirm(`将历史版本内容恢复为本稿件（#${id}）的草稿？\n\n只改这份稿件的草稿内容：记录编号不变，线上已发布版本和全部历史版本都会保留；审核状态与预约发布时间会清空，恢复后需要重新送审、重新发布。`)) return
    setRestoring(versionId)
    setMessage('')
    try {
      const response = await fetch('/api/admin/versions', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, versionId, collection: collectionSlug, updatedAt: preview.updatedAt }),
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(data?.error || '恢复失败')
      setMessage('已恢复为新草稿，正在刷新…')
      setChanges(null)
      if (data?.id) window.location.reload()
    } catch (error) {
      setMessage(error instanceof Error ? error.message : '恢复失败，请刷新重试。')
    } finally {
      setRestoring('')
    }
  }

  return <section className="zhz-version-history" aria-label="历史版本">
    <div className="zhz-version-history__head">
      <h3>历史版本</h3>
      <span>{modified || processing ? '请等待草稿保存后再恢复。' : '先查看差异，再恢复为本稿件的新草稿：编号不变、线上不变、历史保留，恢复后重新送审。'}</span>
    </div>
    {state === 'loading' && <p className="zhz-version-history__note">正在读取版本…</p>}
    {state === 'error' && <p className="zhz-version-history__note">历史版本读取失败，可刷新后重试。</p>}
    {state === 'ready' && rows.length === 0 && <p className="zhz-version-history__note">还没有保存过历史版本。</p>}
    {rows.length > 0 && <ul className="zhz-version-history__list">
      {rows.map(row => <li key={row.id}>
        <div>
          <strong>{row.title}</strong>
          <span>{when(row.updatedAt)} · {row.status === 'published' ? '已发布' : '草稿'}{row.model ? ` · ${row.model}` : ''}</span>
        </div>
        <div className="zhz-version-history__actions">
          <button type="button" className="zhz-admin-btn zhz-admin-btn--quiet" disabled={Boolean(comparing)} onClick={() => void compare(row.id)}>
            {comparing === row.id ? '对比中…' : '查看差异'}
          </button>
          <button type="button" className="zhz-admin-btn zhz-admin-btn--quiet" disabled={Boolean(restoring || modified || processing || preview?.id !== row.id)} onClick={() => void restore(row.id)}>
            {restoring === row.id ? '恢复中…' : '恢复为草稿'}
          </button>
        </div>
      </li>)}
    </ul>}
    {changes && <div className="zhz-version-history__diff">
      <p>与当前草稿相比：{changes.length === 0 ? '没有字段差异。' : `${changes.length} 处差异`}</p>
      <ul>
        {changes.map(change => <li key={change.field}>
          <strong>{change.label}</strong>
          {change.kind === 'image' && (change.beforeImage || change.afterImage)
            ? <span className="zhz-version-history__images">
                <MediaThumb media={media} id={change.beforeImage} />
                <span aria-hidden>→</span>
                <MediaThumb media={media} id={change.afterImage} />
              </span>
            : <span>{change.before} → {change.after}</span>}
          {change.kind === 'image' && (change.beforeImage || change.afterImage) && <span className="zhz-version-history__image-note">{thumbNote(media, change.beforeImage)} → {thumbNote(media, change.afterImage)}</span>}
        </li>)}
      </ul>
    </div>}
    {message && <p className="zhz-version-history__note" role="status">{message}</p>}
  </section>
}
