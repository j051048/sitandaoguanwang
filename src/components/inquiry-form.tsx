'use client'
import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from 'react'
import Link from 'next/link'
import { ArrowUpRight, CheckCircle2, FileUp, LoaderCircle } from 'lucide-react'
import { useDropzone } from 'react-dropzone'
import { Button } from './ui/button'
import { createInquiryRequestId, inquiryModeNeedsName, normalizeInquiryMode, type InquiryMode } from '@/lib/inquiry-modes'
import { dict, localeHref, type Locale } from '@/lib/i18n'

type FieldKey = 'name' | 'contact' | 'message' | 'consent' | 'intent' | 'subject' | 'scenario' | 'deviceNote'
type FieldErrors = Partial<Record<FieldKey, string>>

const FIELD_ORDER: FieldKey[] = ['name', 'contact', 'deviceNote', 'scenario', 'subject', 'message', 'consent', 'intent']
const subscribeToHydration = () => () => {}
const clientReady = () => true
const serverReady = () => false

function messages(en: boolean): Record<FieldKey, string> {
  return {
    name: en ? 'Please enter your name.' : '请填写您的姓名。',
    contact: en ? 'Enter a valid phone number or email address.' : '请填写有效手机号、座机或邮箱。',
    message: en ? 'Please describe your requirement in at least 10 characters.' : '请至少填写 10 个字的需求说明。',
    consent: en ? 'Please agree to the privacy notice before submitting.' : '请先阅读并同意隐私声明。',
    intent: en ? 'Choose the type of enquiry.' : '请选择咨询类型。',
    subject: en ? 'Add the product or configuration you want quoted, or describe it in the notes.' : '请填写要报价的产品或配置，或在补充说明里写清需求。',
    scenario: en ? 'Choose or describe a use scenario.' : '请选择或填写一个使用场景。',
    deviceNote: en ? 'Briefly describe your current equipment or platform. “Model unknown” is fine.' : '请简单描述设备或平台现状；不清楚型号可写“不清楚型号”。',
  }
}

type ModeCopy = { title: string; intro: string; next: string; subjectLabel?: string; subjectPlaceholder?: string }
function modeCopy(mode: InquiryMode, en: boolean): ModeCopy {
  if (mode === 'demo') return en ? {
    title: 'Book a demo', intro: 'Leave a name and a way to reach you. We will prepare a walkthrough for the platform you were viewing; there is no need to write a long brief first.',
    next: 'We will confirm the platform scope and a suitable time before the demo.',
  } : {
    title: '预约演示', intro: '留一个称呼和有效联系方式即可。我们会按您正在查看的平台准备演示，不需要先写长篇需求。',
    next: '演示前我们会先和您确认平台范围与合适的时间。',
  }
  if (mode === 'quote') return en ? {
    title: 'Request a quote', intro: 'Confirm the product or configuration you need. The quote will carry the exact model you were viewing.',
    next: 'We will confirm model, quantity and delivery scope before quoting.',
    subjectLabel: 'Product or configuration to quote', subjectPlaceholder: 'e.g. iSEA STD 900 seawater nutrient analyser',
  } : {
    title: '获取报价', intro: '确认产品或配置后联系我们。报价会带上您正在查看的型号，减少来回核对。',
    next: '报价前我们会先确认型号、数量与交付范围。',
    subjectLabel: '要报价的产品或配置', subjectPlaceholder: '例如：iSEA STD 900 海水营养盐自动分析仪',
  }
  if (mode === 'device') return en ? {
    title: 'Connect existing equipment', intro: 'Leave a contact and briefly describe the equipment or platform you already run. Model unknown is fine — we will help check it.',
    next: 'The integration review starts with brands, interfaces and data ownership.',
    subjectLabel: 'Equipment or platform name', subjectPlaceholder: 'e.g. existing water-quality station, laboratory analyser or monitoring platform',
  } : {
    title: '已有设备接入', intro: '先留联系方式，简单说说现有设备或平台即可。不清楚型号也没关系，我们会帮您核对。',
    next: '接入评估会先核对现有品牌、接口与数据归属。',
    subjectLabel: '设备或平台名称', subjectPlaceholder: '例如：现有水质在线监测站、实验室分析仪或监测平台',
  }
  if (mode === 'plan') return en ? {
    title: 'Plan my scenario', intro: 'Choose a scenario and leave a contact. We will suggest a configuration for that setting.',
    next: 'We will confirm the scenario and site conditions before proposing a configuration.',
  } : {
    title: '按场景看方案', intro: '选一个使用场景并留下联系方式，我们按场景给出配置建议。',
    next: '我们会先确认场景与现场条件，再给出配置建议。',
  }
  return { title: '', intro: '', next: '' }
}

export function InquiryForm({ subject = '', intent = 'solution', mode = 'general', locale = 'zh', phone, email, available, sourcePage }: { subject?: string; intent?: string; mode?: string; locale?: Locale; phone: string; email: string; available: boolean; sourcePage?: string }) {
  const t = dict(locale)
  const en = locale === 'en'
  const activeMode = normalizeInquiryMode(mode)
  const copy = modeCopy(activeMode, en)
  const knownIntent = ['solution', 'product', 'support'].includes(intent) ? intent : activeMode === 'quote' ? 'product' : activeMode === 'device' ? 'support' : 'solution'
  const needsName = inquiryModeNeedsName(activeMode)
  const ready = useSyncExternalStore(subscribeToHydration, clientReady, serverReady)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [attempted, setAttempted] = useState(false)
  const [reference, setReference] = useState('')
  const submitting = useRef(false)
  const requestId = useRef('')
  const formRef = useRef<HTMLFormElement>(null)
  const successRef = useRef<HTMLHeadingElement>(null)
  const messageRef = useRef<HTMLTextAreaElement>(null)
  const [fileNotice, setFileNotice] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null)

  // react-dropzone 只负责本地读取文本需求：不上传服务器、不改变提交校验，
  // 用户可在导入后继续编辑，正式提交仍走原有 /api/inquiry 流程。
  const { getRootProps, getInputProps, open: openFilePicker, isDragActive } = useDropzone({
    noClick: true,
    noKeyboard: true,
    multiple: false,
    maxSize: 256 * 1024,
    accept: {
      'text/plain': ['.txt', '.md', '.csv'],
      'text/markdown': ['.md'],
      'text/csv': ['.csv'],
    },
    onDropAccepted: async (acceptedFiles) => {
      const file = acceptedFiles[0]
      if (!file) return
      try {
        const raw = (await file.text()).replace(/^\uFEFF/, '').trim()
        if (!raw) {
          setFileNotice({ kind: 'error', text: en ? 'That file is empty. Paste your notes below instead.' : '文件内容为空，请直接把需求粘贴到下方文本框。' })
          return
        }
        const current = messageRef.current?.value.trim() || ''
        const separator = current ? '\n\n' : ''
        const combined = `${current}${separator}${raw}`
        const truncated = combined.length > 3000
        if (messageRef.current) messageRef.current.value = combined.slice(0, 3000)
        setFileNotice({
          kind: 'ok',
          text: truncated
            ? (en ? `Imported “${file.name}” (first 3,000 characters kept). Edit the text below if needed.` : `已导入「${file.name}」，超出部分已截断为 3,000 字以内，可在下方继续编辑。`)
            : (en ? `Imported “${file.name}” into the notes field. You can edit it before sending.` : `已把「${file.name}」的内容填入下方文本框，发送前可继续修改。`),
        })
      } catch {
        setFileNotice({ kind: 'error', text: en ? 'Could not read that file. Please paste the text instead.' : '文件读取失败，请改用粘贴文本的方式。' })
      }
    },
    onDropRejected: () => {
      setFileNotice({ kind: 'error', text: en ? 'Use a .txt, .md or .csv file up to 256 KB.' : '仅支持 256 KB 以内的 .txt / .md / .csv 文本文件。' })
    },
  })

  useEffect(() => { if (reference) successRef.current?.focus() }, [reference])

  function showFieldErrors(next: FieldErrors) {
    setFieldErrors(next)
    setError(t.formErrorCheck)
    const first = FIELD_ORDER.find(key => next[key])
    if (!first) return
    const field = formRef.current?.elements.namedItem(first)
    if (field instanceof HTMLElement) {
      field.focus()
      field.scrollIntoView({ block: 'center', behavior: 'instant' })
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting.current || busy || !available) return
    submitting.current = true
    setBusy(true)
    let dispatched = false
    const controller = new AbortController()
    let timer: ReturnType<typeof setTimeout> | undefined
    try {
      setError(''); setFieldErrors({}); setAttempted(false)
      const form = new FormData(event.currentTarget)
      if (!requestId.current) requestId.current = createInquiryRequestId()
      // 校验库只在真正提交时下载，首屏不背这块运行时。
      const { inquirySchema } = await Promise.race([
        import('@/lib/inquiry-validation'),
        new Promise<never>((_, reject) => {
          timer = setTimeout(() => reject(new Error('Validation load timeout')), 15000)
        }),
      ])
      clearTimeout(timer)
      const parsed = inquirySchema.safeParse({ ...Object.fromEntries(form), consent: form.get('consent') === 'on', requestId: requestId.current, sourcePage: sourcePage?.startsWith('/') ? sourcePage.slice(0, 500) : window.location.pathname + window.location.search })
      if (!parsed.success) {
        const errors = messages(en)
        const next: FieldErrors = {}
        for (const issue of parsed.error.issues) {
          const key = issue.path[0] as FieldKey
          if (key in errors && !next[key]) next[key] = errors[key]
        }
        showFieldErrors(next)
        return
      }
      setAttempted(true)
      timer = setTimeout(() => controller.abort(), 30000)
      dispatched = true
      const response = await fetch('/api/inquiry', { signal: controller.signal, method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(parsed.data) })
      const data = await response.json().catch(() => null) as { code?: string; reference?: string; error?: string; fieldErrors?: Record<string, string[]> } | null
      if (!response.ok) {
        if (response.status === 409) {
          requestId.current = ''
          setError(en ? 'This enquiry was already submitted. Please click submit again to send a new enquiry.' : data?.error || '此请求已提交，请再次点击提交以发起新的需求。')
          return
        }
        if (data?.fieldErrors) {
          const errors = messages(en)
          const next: FieldErrors = {}
          for (const [key, values] of Object.entries(data.fieldErrors)) {
            const field = key as FieldKey
            if (field in errors) next[field] = errors[field] || values[0]
          }
          showFieldErrors(next)
          return
        }
        setError(en ? t.formErrorGeneric : data?.error || t.formErrorGeneric)
        return
      }
      if (!data?.reference) { setError(t.formErrorGeneric); return }
      setReference(data.reference)
    } catch {
      setAttempted(true)
      setError(dispatched
        ? (en ? 'Delivery could not be confirmed. Retry with the same details to check your submission.' : '暂时无法确认是否提交成功。请保留当前内容，网络恢复后点击重试。')
        : (en ? 'The form could not load. Nothing was sent. Your entries are preserved. Please retry.' : '表单加载失败，咨询尚未发出。已保留填写内容，请检查网络后重试。'))
    } finally {
      clearTimeout(timer)
      submitting.current = false
      setBusy(false)
    }
  }

  if (!available) return <div id="inquiry-form" className="inquiry-unavailable" role="status"><h2>{en ? 'Online enquiries are temporarily unavailable' : '在线咨询暂不可用'}</h2><p>{en ? 'Please contact us directly or try again later.' : '您可通过以下方式联系我们，或稍后重试。'}</p>{phone && <a href={`tel:${phone}`}>{phone}</a>}{email && <a href={`mailto:${email}`}>{email}</a>}</div>
  if (reference) return <div id="inquiry-form" className="form-success" role="status"><CheckCircle2 size={36} /><h2 ref={successRef} tabIndex={-1}>{t.formSuccessTitle}</h2><p>{t.formSuccessRef}<code>{reference}</code></p>{copy.next && <p>{copy.next}</p>}<p>{t.formSuccessBody}{phone ? <> {en ? 'If you need to add details, call ' : '如需补充信息，请致电 '}<a href={`tel:${phone}`}>{phone}</a>{en ? ' and quote the reference; there is no need to submit again.' : ' 并告知编号，无需重复提交。'}</> : <> {en ? 'If you need to add details, contact us through this page and quote the reference; there is no need to submit again.' : '如需补充信息，请通过本页联系方式告知编号，无需重复提交。'}</>}</p><Button variant="outline" onClick={() => { setReference(''); requestId.current = '' }}>{t.formSuccessAgain}</Button></div>

  const field = (key: FieldKey) => {
    const message = fieldErrors[key]
    return {
      message,
      invalid: Boolean(message),
      describedBy: message ? `inquiry-${key}-error` : undefined,
      error: message ? <span id={`inquiry-${key}-error`} className="field-error">{message}</span> : null,
    }
  }

  return <form ref={formRef} id="inquiry-form" className="inquiry-form" method="post" noValidate onSubmit={submit}>
    <h2>{copy.title || t.formTitle}</h2>
    <p className="form-intro">{copy.intro || t.formIntro}</p>
    {activeMode !== 'general' && <p className="inquiry-mode-note">{en ? 'I need: ' : '本次咨询：'}<strong>{copy.title}</strong></p>}
    {subject && <p className="inquiry-context">{en ? 'Regarding: ' : '正在咨询：'}{subject.slice(0, 200)}</p>}
    {(phone || email) && <p className="inquiry-quick-contact">{en ? 'Need a quick answer? ' : '急事可直接联系：'}{phone && <a href={`tel:${phone}`}>{phone}</a>}{phone && email && (en ? ' or ' : ' 或 ')}{email && <a href={`mailto:${email}`}>{email}</a>}</p>}
    {error && <p className="form-error form-error-summary" role="alert">{error}</p>}
    <input type="hidden" name="mode" value={activeMode} />
    {(activeMode==='demo'||activeMode==='plan') && <input id="inquiry-subject" type="hidden" name="subject" value={subject.slice(0,200)} />}
    <div className="form-grid">
      <label htmlFor="inquiry-name">{t.formName}{needsName ? ' *' : en ? ' (optional)' : '（选填）'}
        <input id="inquiry-name" name="name" aria-label={`${t.formName}${needsName ? ' *' : ''}`} aria-invalid={field('name').invalid} aria-describedby={field('name').describedBy} autoComplete="name" required={needsName} maxLength={60} placeholder={t.formNamePlaceholder} />
        {field('name').error}
      </label>
      <label htmlFor="inquiry-contact">{t.formContact} *
        <input id="inquiry-contact" name="contact" aria-label={`${t.formContact} *`} aria-invalid={field('contact').invalid} aria-describedby={field('contact').describedBy} autoComplete="tel" required maxLength={100} placeholder={t.formContactPlaceholder} />
        {field('contact').error}
      </label>
      <label htmlFor="inquiry-org">{t.formOrganization}
        <input id="inquiry-org" name="organization" aria-label={t.formOrganization} autoComplete="organization" maxLength={120} placeholder={t.formOrganizationPlaceholder} />
      </label>
      {activeMode === 'general' ? <label htmlFor="inquiry-intent">{t.formIntent} *
        <select id="inquiry-intent" name="intent" aria-label={`${t.formIntent} *`} aria-invalid={field('intent').invalid} aria-describedby={field('intent').describedBy} defaultValue={knownIntent}>
          <option value="solution">{t.formIntentSolution}</option>
          <option value="product">{t.formIntentProduct}</option>
          <option value="support">{t.formIntentSupport}</option>
        </select>
        {field('intent').error}
      </label> : <input id="inquiry-intent" type="hidden" name="intent" value={knownIntent} />}
      {activeMode === 'plan' && <label htmlFor="inquiry-scenario" className="wide">{en ? 'Use scenario' : '使用场景'} *
        <select id="inquiry-scenario" name="scenario" aria-label={en ? 'Use scenario *' : '使用场景 *'} aria-invalid={field('scenario').invalid} aria-describedby={field('scenario').describedBy} defaultValue="" required>
          <option value="">{en ? 'Choose a scenario' : '请选择使用场景'}</option>
          <option value="ocean">{en ? 'Ocean and coastal monitoring' : '海洋与近岸监测'}</option>
          <option value="food-safety">{en ? 'Food-safety testing and supervision' : '食品安全检测与监管'}</option>
          <option value="laboratory">{en ? 'Laboratory analysis' : '实验室分析'}</option>
          <option value="other">{en ? 'Other (describe in the notes)' : '其他场景（请在补充说明里写）'}</option>
        </select>
        {field('scenario').error}
      </label>}
      {activeMode === 'device' && <label htmlFor="inquiry-device" className="wide">{en ? 'Current equipment or platform' : '现有设备或平台情况'} *
        <textarea id="inquiry-device" name="deviceNote" aria-label={en ? 'Current equipment or platform *' : '现有设备或平台情况 *'} aria-invalid={field('deviceNote').invalid} aria-describedby={field('deviceNote').describedBy} required maxLength={500} rows={3} placeholder={en ? 'e.g. existing water-quality monitoring station or laboratory analyser; model unknown is fine.' : '例如：现有水质在线监测站或实验室分析仪；不清楚型号可写“不清楚型号”。'} />
        {field('deviceNote').error}
      </label>}
      {copy.subjectLabel && <label htmlFor="inquiry-subject" className="wide">{copy.subjectLabel}{activeMode === 'quote' ? '' : ''}
        <input id="inquiry-subject" name="subject" aria-label={copy.subjectLabel} aria-invalid={field('subject').invalid} aria-describedby={field('subject').describedBy} defaultValue={subject.slice(0, 200)} maxLength={200} placeholder={copy.subjectPlaceholder || t.formSubjectPlaceholder} />
        {field('subject').error}
      </label>}
      {!copy.subjectLabel && activeMode === 'general' && <label htmlFor="inquiry-subject" className="wide">{t.formSubject}
        <input id="inquiry-subject" name="subject" aria-label={t.formSubject} aria-invalid={field('subject').invalid} aria-describedby={field('subject').describedBy} defaultValue={subject.slice(0, 200)} maxLength={200} placeholder={t.formSubjectPlaceholder} />
        {field('subject').error}
      </label>}
      <div className="wide inquiry-message-field">
        <label htmlFor="inquiry-message">{activeMode === 'general' ? `${t.formMessage} *` : en ? 'Anything else? (optional)' : '补充说明（选填）'}
          <textarea ref={messageRef} id="inquiry-message" name="message" aria-label={activeMode === 'general' ? `${t.formMessage} *` : (en ? 'Anything else? (optional)' : '补充说明（选填）')} aria-invalid={field('message').invalid} aria-describedby={field('message').describedBy} required={activeMode === 'general'} minLength={activeMode === 'general' ? 10 : undefined} maxLength={3000} rows={activeMode === 'device' ? 2 : 4} placeholder={activeMode === 'general' ? t.formMessagePlaceholder : en ? 'Optional details: quantity, site conditions, timing…' : '可以补充数量、现场条件、时间要求等（选填）。'} />
        </label>
        {field('message').error}
        <div
          {...getRootProps({ className: `inquiry-dropzone${isDragActive ? ' is-drag-active' : ''}` })}
          aria-label={en ? 'Import a local text brief' : '导入本地文本需求'}
        >
          <input {...getInputProps()} />
          <span className="inquiry-dropzone__icon" aria-hidden="true"><FileUp size={16} /></span>
          <span className="inquiry-dropzone__copy">
            <strong>{isDragActive ? (en ? 'Drop to import' : '松开即可导入') : (en ? 'Have a brief already?' : '已有需求文档？')}</strong>
            <small>{en ? 'Drop a .txt, .md or .csv here, or choose a file — it fills the notes locally.' : '把 .txt / .md / .csv 拖到这里，或选择文件，自动填入上方「补充说明」。'}</small>
          </span>
          <button type="button" className="inquiry-dropzone__button" onClick={openFilePicker}>{en ? 'Choose file' : '选择文件'}</button>
        </div>
        {fileNotice && (
          <p className={`inquiry-file-notice is-${fileNotice.kind}`} role={fileNotice.kind === 'error' ? 'alert' : 'status'}>{fileNotice.text}</p>
        )}
      </div>
      <label className="honeypot" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
    </div>
    <label className="form-consent">
      <input type="checkbox" name="consent" required aria-invalid={field('consent').invalid} aria-describedby={field('consent').describedBy} />
      <span>{t.formConsentBefore}<Link href={localeHref('/privacy', locale)} target="_blank">{t.formConsentLink}</Link>{t.formConsentAfter}</span>
    </label>
    {field('consent').error}
    <Button type="submit" disabled={!ready || busy} aria-busy={busy}>{busy ? <><LoaderCircle size={17} className="animate-spin" />{t.formSubmitting}</> : <>{error && attempted ? t.formRetry : t.formSubmit} <ArrowUpRight size={17} /></>}</Button>
  </form>
}
