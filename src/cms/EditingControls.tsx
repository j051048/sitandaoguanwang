'use client'

import { PublishButton, toast, useAuth, useDocumentInfo, useFormFields, useFormModified, useFormProcessing } from '@payloadcms/ui'
import { useState, type MouseEvent } from 'react'
import type { User } from '../payload-types'
import { livePageHref } from '../lib/admin-links'
import { validateImportedImagePath } from '../lib/content-image'
import { canPublish, publicationHint, publicationProblems } from '../lib/workflow'
import { adminFailureFromResponse, describeAdminFailure } from '../lib/admin-error-messages'

function failureText(message: { title: string; next: string }) {
  return `${message.title}。${message.next}`
}

function goToField(event: MouseEvent<HTMLButtonElement>, path: string) {
  const form = event.currentTarget.closest('form')
  const field = (form ?? document).querySelector<HTMLElement>(`#field-${path}`)
  if (!field) return
  const control = field.matches('input, textarea, select') ? field
    : field.querySelector<HTMLElement>('textarea, input:not([type="hidden"]):not([type="file"]), [role="combobox"], button:not(:disabled)')
  field.scrollIntoView({ block: 'center', behavior: 'instant' })
  control?.focus({ preventScroll: true })
}

export function GuidedPublish() {
  const { user } = useAuth<User>()
  const { collectionSlug, id } = useDocumentInfo()
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const image = useFormFields(([fields]) => fields.image?.value)
  const imagePath = useFormFields(([fields]) => fields.imagePath?.value)
  const title = useFormFields(([fields]) => fields.title?.value)
  const slug = useFormFields(([fields]) => fields.slug?.value)
  const productKind = useFormFields(([fields]) => fields.productKind?.value)
  const model = useFormFields(([fields]) => fields.model?.value)
  const category = useFormFields(([fields]) => fields.category?.value)
  const description = useFormFields(([fields]) => fields.description?.value)
  const evidence = useFormFields(([fields]) => fields.evidence?.value)
  const authorization = useFormFields(([fields]) => fields.authorization?.value)
  const sourceUrl = useFormFields(([fields]) => fields.sourceUrl?.value)
  const modified = useFormModified()
  const processing = useFormProcessing()
  const fields = { collection: collectionSlug, image, imagePath, title, slug, model, productKind, category, description, evidence, authorization, sourceUrl }
  const problems = publicationProblems(fields)
  async function submitForReview() {
    if (!id || !collectionSlug) return
    setSubmitting(true)
    try {
      setSubmitError('')
      const response = await fetch(`/api/${collectionSlug}/${id}?draft=true&depth=0`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reviewStatus: 'pending' }),
      })
      if (!response.ok) {
        setSubmitError(failureText(await adminFailureFromResponse(response)))
        toast.error('提交审核没有成功，请查看下方原因。')
        return
      }
      toast.success('已提交审核，审核员会处理。')
      window.location.reload()
    } catch {
      const failure = describeAdminFailure({ offline: true })
      setSubmitError(failureText(failure))
      toast.error('提交审核没有成功，请查看下方原因。')
    } finally {
      setSubmitting(false)
    }
  }
  if (!canPublish(user?.role)) return (
    <div className="zhz-publish-group">
      <button className="zhz-admin-btn" type="button" disabled={submitting || !id || processing || modified || problems.length > 0} onClick={submitForReview}>
        {submitting ? '提交中…' : '提交审核'}
      </button>
      <span role="status" className="zhz-publish-hint">{problems[0]?.message || (processing || modified ? '请等待草稿保存后再送审。' : '保存草稿后提交，由审核员或管理员发布。')}</span>
      {problems.length > 0 && <button type="button" className="zhz-field-action" onClick={event => goToField(event, problems[0].path)}>去补齐：{problems[0].label}</button>}
      {submitError && <span role="alert" className="zhz-publish-hint zhz-publish-hint--warn">{submitError}</span>}
    </div>
  )
  const hint = publicationHint({ role: user?.role, ...fields })

  if (hint) return (
    <div className="zhz-publish-group">
      <span role="status" className="zhz-publish-hint zhz-publish-hint--warn">
        <span className="zhz-publish-hint__dot" aria-hidden="true" />
        <span>{hint}</span>
      </span>
      {problems.length > 0 && (
        <button className="zhz-field-action" type="button" onClick={event => goToField(event, problems[0].path)}>
          去补齐：{problems[0].label}
        </button>
      )}
    </div>
  )
  return <PublishButton label="发布到官网" />
}

export function ViewLivePage() {
  const { collectionSlug, hasPublishedDoc, initialData } = useDocumentInfo()
  const formSlug = useFormFields(([fields]) => fields.slug?.value)
  if (!hasPublishedDoc) return null
  const slug = typeof initialData?.slug === 'string' && initialData.slug.trim() ? initialData.slug : formSlug
  const href = livePageHref(collectionSlug, slug)
  if (!href) return null
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="zhz-live-link">
      <span>打开线上页面</span>
      <span aria-hidden="true">↗</span>
    </a>
  )
}

export function GuardedUnpublish() {
  const { user } = useAuth<User>()
  const { id, collectionSlug, hasPublishedDoc } = useDocumentInfo()
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  if (!hasPublishedDoc || !canPublish(user?.role) || !id || !collectionSlug) return null

  async function unpublish() {
    setBusy(true)
    setError('')
    try {
      const response = await fetch('/api/admin/unpublish', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ collection: collectionSlug, id }),
      })
      if (!response.ok) {
        const result = await response.json().catch(() => ({}))
        setError(failureText(describeAdminFailure({ status: response.status, message: result?.errors?.[0]?.message || result?.error })))
        return
      }
      toast.success('已从官网撤下，变为草稿。内容和历史版本都还在，随时可以重新发布。')
      window.location.reload()
    } catch {
      setError(failureText(describeAdminFailure({ offline: true })))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="zhz-unpublish">
      {!confirming ? (
        <button type="button" className="zhz-unpublish__button" onClick={() => setConfirming(true)}>下架官网内容</button>
      ) : (
        <div className="zhz-unpublish__confirm" role="alertdialog" aria-label="确认下架官网内容">
          <strong>确定要从官网撤下这条内容吗？</strong>
          <p>撤下后客户立即看不到，但内容会留在草稿箱里，随时可以再点「发布到官网」重新上线。</p>
          <div className="zhz-unpublish__actions">
            <button type="button" className="zhz-unpublish__button zhz-unpublish__button--danger" disabled={busy} onClick={() => void unpublish()}>
              {busy ? '正在撤下…' : '确认下架'}
            </button>
            <button type="button" className="zhz-unpublish__button" disabled={busy} onClick={() => { setConfirming(false); setError('') }}>先不下架</button>
          </div>
          {error && <p className="zhz-unpublish__error" role="alert">{error}</p>}
        </div>
      )}
    </div>
  )
}

export function ImportedCover() {
  const uploaded = useFormFields(([fields]) => fields.image?.value)
  const path = useFormFields(([fields]) => fields.imagePath?.value)
  if (uploaded || typeof path !== 'string' || !path || validateImportedImagePath(path) !== true) return null
  return (
    <figure className="zhz-imported-cover">
      <a className="zhz-imported-cover__thumb" href={path} target="_blank" rel="noopener noreferrer" aria-label="在新窗口查看当前封面原图">
        <img src={path} alt="当前使用的封面" width={120} height={80} />
      </a>
      <figcaption className="zhz-imported-cover__body">
        <span className="zhz-imported-cover__tag">正在使用的封面图</span>
        <p className="zhz-imported-cover__desc">点左图可放大看原图。想换图时，直接在上面上传新图，然后点右上角「发布到官网」就会换掉。</p>
      </figcaption>
    </figure>
  )
}
