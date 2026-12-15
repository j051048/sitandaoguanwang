'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Send } from 'lucide-react'
import { createInquiryRequestId } from '@/lib/inquiry-modes'
import { spaqBrand } from '@/lib/spaq-site'

type FormStatus = 'idle' | 'sending' | 'sent'

function errorMessage(name: string, value: string, consent: boolean) {
  if (name === 'name' && value.trim().length === 0) return '请填写您的姓名。'
  if (name === 'contact' && value.trim().length < 5) return '请填写手机、电话或邮箱，便于我们与您联系。'
  if (name === 'message' && value.trim().length < 10) return '请至少填写 10 个字的需求说明。'
  if (name === 'consent' && !consent) return '请先阅读并同意隐私声明。'
  return ''
}

export function ContactForm() {
  const [status, setStatus] = useState<FormStatus>('idle')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [serverError, setServerError] = useState('')

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (status === 'sending') return
    const form = event.currentTarget
    const formData = new FormData(form)
    const name = String(formData.get('name') ?? '').trim()
    const contact = String(formData.get('contact') ?? '').trim()
    const organization = String(formData.get('organization') ?? '').trim()
    const message = String(formData.get('message') ?? '').trim()
    const website = String(formData.get('website') ?? '')
    const consent = formData.get('consent') === 'on'

    const nextErrors: Record<string, string> = {}
    for (const [field, value] of [
      ['name', name],
      ['contact', contact],
      ['message', message],
    ] as const) {
      const error = errorMessage(field, value, consent)
      if (error) nextErrors[field] = error
    }
    if (!consent) nextErrors.consent = errorMessage('consent', '', consent)
    setErrors(nextErrors)
    setServerError('')
    if (Object.keys(nextErrors).length > 0) return

    setStatus('sending')
    try {
      const response = await fetch('/api/inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requestId: createInquiryRequestId(),
          name,
          contact,
          organization,
          intent: 'solution',
          mode: 'general',
          subject: '官网在线咨询',
          message,
          sourcePage: typeof window === 'undefined' ? '/contact' : window.location.pathname,
          consent,
          website,
        }),
      })
      const body = (await response.json().catch(() => null)) as
        | { error?: string; fieldErrors?: Record<string, string[]> }
        | null
      if (!response.ok) {
        if (body?.fieldErrors) {
          const apiErrors: Record<string, string> = {}
          for (const [field, messages] of Object.entries(body.fieldErrors)) {
            if (Array.isArray(messages) && messages[0]) apiErrors[field] = messages[0]
          }
          setErrors(apiErrors)
        }
        setServerError(body?.error || `提交失败，请稍后重试，或拨打全国热线 ${spaqBrand.hotline} 联系我们。`)
        setStatus('idle')
        return
      }
      setStatus('sent')
    } catch {
      setServerError(`网络异常，请稍后重试，或拨打全国热线 ${spaqBrand.hotline} 联系我们。`)
      setStatus('idle')
    }
  }

  if (status === 'sent') {
    return (
      <div className="spq-form-success" role="status">
        <h2>提交成功</h2>
        <p>我们已收到您的咨询，将尽快与您联系。如需更快响应，请拨打全国热线 {spaqBrand.hotline}。</p>
        <button type="button" className="spq-btn spq-btn--ghost" onClick={() => setStatus('idle')}>
          继续咨询
        </button>
      </div>
    )
  }

  return (
    <form className="spq-form" onSubmit={handleSubmit} noValidate>
      <div className="spq-form-row">
        <label htmlFor="spq-contact-name">
          姓名 <span aria-hidden="true">*</span>
        </label>
        <input
          id="spq-contact-name"
          name="name"
          type="text"
          autoComplete="name"
          placeholder="怎么称呼您"
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? 'spq-contact-name-error' : undefined}
          maxLength={60}
        />
        {errors.name ? (
          <p id="spq-contact-name-error" className="spq-field-error">
            {errors.name}
          </p>
        ) : null}
      </div>
      <div className="spq-form-row">
        <label htmlFor="spq-contact-contact">
          联系方式 <span aria-hidden="true">*</span>
        </label>
        <input
          id="spq-contact-contact"
          name="contact"
          type="text"
          autoComplete="tel"
          placeholder="手机 / 电话 / 邮箱"
          aria-invalid={Boolean(errors.contact)}
          aria-describedby={errors.contact ? 'spq-contact-contact-error' : undefined}
          maxLength={120}
        />
        {errors.contact ? (
          <p id="spq-contact-contact-error" className="spq-field-error">
            {errors.contact}
          </p>
        ) : null}
      </div>
      <div className="spq-form-row">
        <label htmlFor="spq-contact-organization">单位名称</label>
        <input
          id="spq-contact-organization"
          name="organization"
          type="text"
          autoComplete="organization"
          placeholder="选填"
          maxLength={120}
        />
      </div>
      <div className="spq-form-row">
        <label htmlFor="spq-contact-message">
          需求说明 <span aria-hidden="true">*</span>
        </label>
        <textarea
          id="spq-contact-message"
          name="message"
          rows={6}
          placeholder="请简单说明使用场景、监测参数或希望了解的产品，至少 10 个字"
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? 'spq-contact-message-error' : undefined}
          maxLength={3000}
        />
        {errors.message ? (
          <p id="spq-contact-message-error" className="spq-field-error">
            {errors.message}
          </p>
        ) : null}
      </div>

      <div className="spq-honeypot" aria-hidden="true">
        <label htmlFor="spq-contact-website">网站</label>
        <input id="spq-contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="spq-form-consent">
        <input
          id="spq-contact-consent"
          name="consent"
          type="checkbox"
          aria-invalid={Boolean(errors.consent)}
          aria-describedby={errors.consent ? 'spq-contact-consent-error' : undefined}
        />
        <label htmlFor="spq-contact-consent">
          我已阅读并同意 <Link href="/privacy">《隐私声明》</Link>，同意贵司为回复本次咨询使用我提交的信息。
        </label>
      </div>
      {errors.consent ? (
        <p id="spq-contact-consent-error" className="spq-field-error">
          {errors.consent}
        </p>
      ) : null}
      {serverError ? (
        <p className="spq-form-error" role="alert">
          {serverError}
        </p>
      ) : null}

      <button type="submit" className="spq-btn spq-btn--primary" disabled={status === 'sending'}>
        {status === 'sending' ? '正在提交…' : '提交咨询'}
        <Send aria-hidden="true" size={16} />
      </button>
      <p className="spq-form-note">
        也可以直接致电全国热线{' '}
        <a href={`tel:${spaqBrand.hotline}`}>{spaqBrand.hotline}</a>
        ，或销售热线 <a href={`tel:${spaqBrand.salesPhone}`}>{spaqBrand.salesPhone}</a>。
      </p>
    </form>
  )
}
