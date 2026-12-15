'use client'

import { useEffect, useState } from 'react'
import { useDocumentInfo } from '@payloadcms/ui'

type MediaValue = {
  url?: string
  filename?: string
  sizes?: { card?: { url?: string } }
} | number | null

type PublishedArticle = {
  id: number
  title?: string
  slug?: string
  description?: string
  category?: string
  publishedDate?: string
  updatedAt?: string
  image?: MediaValue
  imagePath?: string
  _status?: string
}

const categoryLabels: Record<string, string> = {
  company: '公司动态',
  technology: '技术洞察',
  industry: '行业观察',
}

function imageURL(value: MediaValue | undefined) {
  if (!value || typeof value === 'number') return ''
  return value.sizes?.card?.url || value.url || ''
}

function formatDate(value?: string) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' })
}

/**
 * Shows the article that anonymous visitors currently see. This is intentionally
 * loaded from the published API, not the editor form, so staff can compare a new
 * draft with the live title, summary and cover before publishing.
 */
export function PublishedVersionPreview() {
  const { id, collectionSlug } = useDocumentInfo()
  const [article, setArticle] = useState<PublishedArticle | null>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'none' | 'error'>('loading')

  useEffect(() => {
    if (collectionSlug !== 'articles' || !id) {
      setStatus('none')
      return
    }
    let cancelled = false
    setStatus('loading')
    fetch(`/api/articles/${id}?draft=false&depth=1`, { credentials: 'include', cache: 'no-store' })
      .then(async response => {
        if (response.status === 404) {
          if (!cancelled) setStatus('none')
          return null
        }
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        return response.json() as Promise<PublishedArticle>
      })
      .then(data => {
        if (cancelled) return
        if (data) {
          if (data._status !== 'published') {
            setStatus('none')
            return
          }
          setArticle(data)
          setStatus('ready')
        }
      })
      .catch(() => {
        if (!cancelled) setStatus('error')
      })
    return () => { cancelled = true }
  }, [collectionSlug, id])

  if (collectionSlug !== 'articles' || !id) return null

  const cover = article ? imageURL(article.image) || article.imagePath || '' : ''
  const href = article?.slug ? `/insights/${article.slug}` : ''

  return <section className="zhz-published-preview" aria-label="线上已发布版本">
    <div className="zhz-published-preview__head">
      <div>
        <p className="zhz-published-preview__eyebrow">{status === 'ready' ? '客户当前看到' : '发布对比'}</p>
        <h2>线上已发布版本</h2>
      </div>
      {href ? <a href={href} target="_blank" rel="noreferrer">打开线上页面 ↗</a> : null}
    </div>

    {status === 'loading' ? <p className="zhz-published-preview__note">正在读取线上版本…</p> : null}
    {status === 'error' ? <p className="zhz-published-preview__note zhz-published-preview__note--warn">线上版本读取失败；请检查公开接口后重试。</p> : null}
    {status === 'none' ? <p className="zhz-published-preview__note">这篇文章还没有发布过。首次发布后，这里会显示客户看到的版本。</p> : null}

    {status === 'ready' && article ? <>
      <div className="zhz-published-preview__body">
        <div className="zhz-published-preview__media">
          {cover ? <img src={cover} alt="" /> : <span>线上版本没有封面图</span>}
        </div>
        <div className="zhz-published-preview__copy">
          <span className="zhz-published-preview__category">{article.category ? categoryLabels[article.category] || article.category : '未分类'}</span>
          <strong>{article.title || '未命名文章'}</strong>
          {article.description ? <p>{article.description}</p> : <p className="zhz-published-preview__muted">没有简介</p>}
          <small>{article.publishedDate ? `显示日期 ${formatDate(article.publishedDate)}` : ''}{article.updatedAt ? ` · 线上更新 ${formatDate(article.updatedAt)}` : ''}</small>
        </div>
      </div>
      <p className="zhz-published-preview__hint">这是匿名访客现在看到的版本。修改草稿不会立即改变这里，发布后才会替换。</p>
    </> : null}
  </section>
}
