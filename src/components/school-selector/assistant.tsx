'use client'
import { groupForTask, groupCatalogHref } from '@/data/school-solution-groups'
import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Check, ChevronLeft, Printer, Copy } from 'lucide-react'
import {
  type Attachment,
  type Condition,
  type Selection,
  type Task,
  conditions,
  tasks,
  selectorPath,
  validateAttachment,
  validateSelection,
  version,
} from '@/lib/school-selector/input'
import {
  type Snapshot,
  type Pair,
  brief,
  describe,
  labels,
  questions,
  consistency,
  evaluate,
} from '@/lib/school-selector/rules'
import { localeHref, type Locale } from '@/lib/i18n'
import { schoolSampleOptions } from '@/data/school-equipment'
import { InquiryForm } from '../inquiry-form'
import { trackEvent } from '../analytics-events'

type Draft = Partial<Selection> & Pick<Selection, 'goals' | 'answers'>
const empty: Draft = { goals: [], answers: {} }
const examples: Selection[] = [
  {
    role: 'school',
    stage: 'upgrade',
    scale: 'single',
    goals: ['sample', 'test'],
    answers: { cold: 'yes', label: 'no', test: 'yes' },
  },
  {
    role: 'school',
    stage: 'new',
    scale: 'single',
    goals: ['sample', 'stock'],
    answers: { cold: 'no', label: 'no', stock: 'unknown' },
  },
  {
    role: 'authority',
    stage: 'upgrade',
    scale: 'multi',
    same: 'unknown',
    goals: ['district', 'camera'],
    answers: { district: 'yes', camera: 'unknown' },
  },
]
const exampleTitles: Pair[] = [
  ['有冷藏柜，缺称重打签', 'Storage but no labelling'],
  ['新建食堂，留样与收货', 'New kitchen and receiving'],
  ['多校监管，已有平台', 'Existing oversight platform'],
]
const phases: Pair[] = [
  ['项目情况', 'Project'],
  ['优先需求', 'Priorities'],
  ['已有条件', 'Inventory'],
  ['初步建议', 'Plan'],
]
const tri = ['yes', 'no', 'unknown'] as const
const school = '/solutions/school-food-safety'
const storageKey = 'zhz-selector-v1'
const fallback: Snapshot = { models: [], unavailable: true }

export function Assistant({
  locale,
  phone,
  email,
  available,
}: {
  locale: Locale
  phone: string
  email: string
  available: boolean
}) {
  const en = locale === 'en',
    l = en ? 1 : 0
  const t = (zh: string, english: string) => (en ? english : zh)
  const [draft, setDraft] = useState<Draft>(empty)
  const [source, setSource] = useState<Attachment['source']>('direct')
  const [step, setStep] = useState(0)
  const [example, setExample] = useState(false)
  const [error, setError] = useState('')
  const [catalog, setCatalog] = useState<(Snapshot & { available?: boolean }) | null>(null)
  const canSubmit = catalog?.available ?? available
  const [form, setForm] = useState(false)
  const [attach, setAttach] = useState(true)
  const [mode, setMode] = useState<'plan' | 'device'>('plan')
  const [done, setDone] = useState(false)
  const [copyText, setCopyText] = useState('')
  const [date, setDate] = useState('')
  const [review, setReview] = useState<'none' | 'refresh' | 'confirm'>('none')
  const heading = useRef<HTMLHeadingElement>(null)
  const seen = useRef(new Set<string>())
  function event(name: string) {
    if (example || seen.current.has(name)) return
    seen.current.add(name)
    // Session flags only. No identifiers, customer information or answers.
    try {
      const key = storageKey + '-event-' + name
      if (Number(sessionStorage.getItem(key)) > Date.now()) return
      sessionStorage.setItem(key, String(Date.now() + 30 * 60_000))
    } catch {}
    trackEvent('selector_' + name)
  }
  useEffect(() => {
    const [origin, task] = location.hash.slice(1).split('-')
    if (
      origin === 'guide' ||
      origin === 'home' ||
      origin === 'products' ||
      origin === 'school' ||
      origin === 'sample'
    )
      setSource(origin)
    if (origin === 'sample') setDraft({ ...empty, goals: ['sample'] })
    if (origin === 'guide' && tasks.includes(task as Task)) setDraft({ ...empty, goals: [task as Task] })
    try {
      const saved = sessionStorage.getItem(storageKey)
      sessionStorage.removeItem(storageKey)
      if (
        saved &&
        performance
          .getEntriesByType('navigation')
          .some((x) => (x as PerformanceNavigationTiming).type === 'back_forward')
      ) {
        const data = JSON.parse(saved)
        const check = validateAttachment(data.attachment)
        if (check && data.until > Date.now()) {
          setDraft(check.input)
          setSource(check.source)
          setStep(3)
          seen.current.add('complete')
        }
      }
    } catch {
      setError(t('未能恢复进度，请重新选择。', 'Start again to restore your choices.'))
    }
    event('view')
  }, [])
  useEffect(() => {
    if (step !== 3 || review === 'confirm') return
    let active = true
    setDate(new Date().toLocaleDateString(en ? 'en-GB' : 'zh-CN'))
    let sequence = 0
    const refresh = async () => {
      const current = ++sequence
      let next: Snapshot = fallback
      try {
        const r = await fetch('/api/school-selector/catalog', {
          cache: 'no-store',
          signal: AbortSignal.timeout(6000),
        })
        if (r.ok) {
          const data = await r.json()
          if (
            Array.isArray(data?.models) &&
            data.models.every(
              (m: Snapshot['models'][number]) =>
                m && typeof m.model === 'string' && /^[a-z0-9-]+$/.test(m.slug),
            )
          )
            next = data
        }
      } catch {
        /* Keep the generic checklist available. */
      }
      if (active && current === sequence) {
        setCatalog(next)
        if (review === 'refresh') setReview('confirm')
      }
    }
    if (!catalog || review === 'refresh') void refresh()
    window.addEventListener('pageshow', refresh)
    return () => {
      active = false
      window.removeEventListener('pageshow', refresh)
    }
  }, [step, en, review])
  function move(n: number) {
    setStep(n)
    setForm(false)
    setDone(false)
    setAttach(true)
    setCatalog(null)
    setCopyText('')
    setError('')
    setReview('none')
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true })
      heading.current?.scrollIntoView({ block: 'start' })
    })
  }
  function reset() {
    setDraft(empty)
    setExample(false)
    seen.current.clear()
    move(0)
    try {
      sessionStorage.removeItem(storageKey)
    } catch {}
  }
  const input = validateSelection(draft)
  const result = input && catalog ? evaluate(input, catalog) : null
  const goals = draft.goals
  function next() {
    if (
      step === 0 &&
      (!draft.role || !draft.stage || !draft.scale || (draft.scale === 'multi' && !draft.same))
    )
      return setError(t('请完成项目情况选择。', 'Complete the project choices.'))
    if (step === 1 && !goals.length) return setError(t('请先选一项需求。', 'Choose at least one priority.'))
    if (step === 2) {
      if (!input)
        return setError(t('还有未回答的问题，可以选择“不确定”。', 'Answer every question or choose Unsure.'))
      event('complete')
    }
    move(step + 1)
  }
  function choose(goal: Task) {
    if (!goals.includes(goal) && goals.length === 3)
      return setError(t('已选三项，请先取消一项再选择。', 'Remove a choice before adding another.'))
    const updated = goals.includes(goal) ? goals.filter((g) => g !== goal) : [...goals, goal]
    const answers = { ...draft.answers }
    for (const k of conditions(goals)) if (!conditions(updated).includes(k)) delete answers[k]
    setDraft({ ...draft, goals: updated, answers })
    setError('')
  }
  function group<K extends keyof typeof labels>(
    title: string,
    items: readonly K[],
    value: K | undefined,
    pick: (k: K) => void,
    copy: Partial<Record<K, Pair>> = {},
  ) {
    return (
      <fieldset>
        <legend>{title}</legend>
        <div className="ss-options">
          {items.map((k) => (
            <button
              type="button"
              key={k}
              aria-pressed={k === value}
              onClick={() => {
                event('start')
                pick(k)
                setError('')
              }}
            >
              <i aria-hidden="true">{k === value && <Check size={13} />}</i>
              {(copy[k] || labels[k])[l]}
            </button>
          ))}
        </div>
      </fieldset>
    )
  }
  const title = [
    t('先看看食堂需要补哪一环', 'What does your kitchen need?'),
    t('您最想先解决什么？', 'Choose up to three priorities'),
    t('哪些设备或系统已经有了？', 'What do you have today?'),
    t('您的初步配置建议', 'Your initial assessment'),
  ][step]
  const disclaimer = t(
    '仅供初步沟通。设备兼容性、数量、服务范围及报价需经技术人员确认。',
    'For discussion only. Confirm compatibility, quantities, service scope and pricing with the technical team.',
  )
  const note =
    input && result
      ? [
          (example ? t('示例 · ', 'Example · ') : '') +
            t('中合众 · 校园食安沟通单', 'ZHZ · School kitchen checklist') +
            '  ' +
            date,
          brief(input, result, l),
          disclaimer,
        ].join('\n')
      : ''
  function remember() {
    if (input && result && !example)
      try {
        sessionStorage.setItem(
          storageKey,
          JSON.stringify({
            attachment: { input, source, revision: result.revision },
            until: Date.now() + 15 * 60000,
          }),
        )
      } catch {}
  }
  return (
    <div className="ss-app">
      <ol className="ss-steps">
        {phases.map((v, i) => (
          <li key={v[0]} className={step > i ? 'passed' : ''} aria-current={step === i ? 'step' : undefined}>
            <span>0{i + 1}　</span>
            {v[l]}
          </li>
        ))}
      </ol>
      <div className="ss-grid">
        <article className="ss-card">
          <h2 ref={heading} tabIndex={-1}>
            {example ? t('示例 · ', 'Example · ') : ''}
            {title}
          </h2>
          {step === 0 && (
            <>
              <p>
                {t(
                  '回答三组问题，了解哪些设备可以优先评估复用、哪些环节需要补充。',
                  'Answer three short groups of questions to see what to reuse and what to check.',
                )}
              </p>
              {group(
                t('您代表哪一方？', 'Your organisation'),
                ['school', 'authority', 'caterer'],
                draft.role,
                (role) => setDraft({ ...draft, role }),
              )}
              {group(
                t('项目进行到哪一步？', 'Project stage'),
                ['upgrade', 'new', 'explore'],
                draft.stage,
                (stage) => setDraft({ ...draft, stage }),
              )}
              {group(
                t('本次涉及几个食堂或供餐点？', 'How many locations?'),
                ['single', 'multi', 'unknown'],
                draft.scale,
                (scale) => setDraft({ ...draft, scale, same: scale === 'multi' ? draft.same : undefined }),
              )}
              {draft.scale === 'multi' &&
                group(
                  t('各处设备条件一致吗？', 'Are the sites equipped similarly?'),
                  tri,
                  draft.same,
                  (same) => setDraft({ ...draft, same }),
                  consistency,
                )}
            </>
          )}
          {step === 1 && (
            <>
              <p>
                {t(
                  '按优先顺序选 1 至 3 项，再次点击即可取消。',
                  'Choose in priority order. Tap again to remove.',
                )}
                　{goals.length} / 3
              </p>
              <div className="ss-options ss-double">
                {tasks.map((g) => (
                  <button key={g} aria-pressed={goals.includes(g)} onClick={() => choose(g)}>
                    <i aria-hidden="true">{goals.includes(g) && goals.indexOf(g) + 1}</i>
                    {labels[g][l]}
                  </button>
                ))}
              </div>
            </>
          )}
          {step === 2 && (
            <>
              <p>
                {t(
                  '不清楚或只有部分功能时选“不确定”。已有设备仍需核对接口和实际状态。',
                  'Choose Unsure for partial or unknown features. Compatibility still requires review.',
                )}
              </p>
              {conditions(goals).map((k: Condition) => (
                <div key={k}>
                  {group(questions[k][l], tri, draft.answers[k], (v) =>
                    setDraft({ ...draft, answers: { ...draft.answers, [k]: v } }),
                  )}
                </div>
              ))}
            </>
          )}
          {step === 3 && !result && <p role="status">{t('正在核对公开目录…', 'Checking the catalogue…')}</p>}
          {step === 3 && input && result && (
            <>
              <p className="ss-small">
                {date}　·　{t('规则版本', 'Rules')} {version}
              </p>
              <p className="ss-hint">{result.conclusion[l]}</p>
              {result.context.slice(1).map((v) => (
                <p key={v[0]}>{v[l]}</p>
              ))}
              <div className="ss-facts">
                <strong>{t('您的选择', 'Your choices')}</strong>
                {describe(input, l).map((v) => (
                  <p key={v}>{v}</p>
                ))}
              </div>
              {catalog?.unavailable && (
                <p role="status">
                  {t(
                    '暂未核对在售产品，先按以下清单准备。',
                    'Live product list unavailable. Use this general checklist first.',
                  )}
                </p>
              )}
              {result.rows.map((r) => {
                const sample = schoolSampleOptions.find(
                  (o) =>
                    o.image ===
                    (
                      { R02: 'station.jpg', R03: 'cabinet.png', R04: 'combined.png' } as Record<
                        string,
                        string
                      >
                    )[r.id],
                )
                return (
                  <section className="ss-row" key={r.id}>
                    <div>
                      <small>
                        {labels[r.goal][l]}　·　{r.id}
                      </small>
                      <h3>{r.title[l]}</h3>
                      <a className="text-link" href={groupCatalogHref(groupForTask(r.goal), l ? 'en' : 'zh')} target="_blank" rel="noopener noreferrer">{groupForTask(r.goal)[l ? 'en' : 'zh'].name} ↗</a>
                      <details className="ss-reason">
                        <summary>{t('为什么这样建议？', 'Why this suggestion?')}</summary>
                        <p>{r.why[l]}</p>
                      </details>
                      {r.id === 'test-gap' && !catalog?.unavailable && !result.models.length && (
                        <p>
                          {t(
                            '暂无匹配的在售型号，请与技术人员核对检测项目。',
                            'No matching model. Review the test scope with our team.',
                          )}
                        </p>
                      )}
                      <p>
                        <strong>{t('请核对　', 'Check · ')}</strong>
                        {r.check[l]}
                      </p>
                      {r.goal === 'test' &&
                        result.models.map((m) => (
                          <a
                            className="ss-link"
                            key={m.slug}
                            href={localeHref('/products/' + m.slug, locale)}
                            onClick={remember}
                          >
                            {t('候选', 'Candidate')} {m.model} ↗
                          </a>
                        ))}
                      <a
                        className="ss-link"
                        href={localeHref(school, locale) + '#' + r.anchor}
                        onClick={remember}
                      >
                        {t('查看相关配置与流程', 'View related guidance')} ↗
                      </a>
                    </div>
                    {sample && (
                      <figure>
                        <Image
                          src={'/images/school-sample-' + sample.image}
                          width={110}
                          height={152}
                          alt={sample.title[locale]}
                        />
                        <figcaption>{t('设备示意', 'Illustration')}</figcaption>
                      </figure>
                    )}
                  </section>
                )
              })}
              <p>
                <strong>{result.implementation[l]}</strong>
              </p>
              <p className="ss-small">{disclaimer}</p>
              <div className="ss-actions">
                {example ? (
                  <button className="ss-primary" onClick={reset}>
                    {t('按我的情况填写', 'Start my own plan')}
                  </button>
                ) : (
                  !form && (
                    <button
                      className="ss-primary"
                      onClick={() => {
                        event('contact')
                        setForm(true)
                        setMode(
                          input.stage === 'upgrade' && Object.values(input.answers).includes('yes')
                            ? 'device'
                            : 'plan',
                        )
                        requestAnimationFrame(() =>
                          document.querySelector('.ss-form')?.scrollIntoView({ block: 'start' }),
                        )
                      }}
                    >
                      {t('请技术人员核对', 'Request a review')}
                    </button>
                  )
                )}
                <button
                  onClick={() => {
                    event('print')
                    window.print()
                  }}
                >
                  <Printer size={16} />
                  {t('打印 / 存为 PDF', 'Print / PDF')}
                </button>
                <button
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(note)
                      setError(t('沟通单已复制。', 'Copied.'))
                    } catch {
                      setCopyText(note)
                    }
                  }}
                >
                  <Copy size={16} />
                  {t('复制沟通单', 'Copy')}
                </button>
              </div>
              {copyText && (
                <textarea
                  className="ss-copy"
                  aria-label={t('请手动复制', 'Copy manually')}
                  readOnly
                  onFocus={(e) => e.target.select()}
                  value={copyText}
                />
              )}
              {form && !example && (
                <section className="ss-form">
                  {!done && canSubmit && (
                    <>
                      <h3>{t('确认您愿意发送的内容', 'Confirm what to share')}</h3>
                      <label>
                        <input
                          type="checkbox"
                          checked={attach}
                          onChange={(e) => setAttach(e.target.checked)}
                        />{' '}
                        {t('附上本页选择与初步建议', 'Include my selections and assessment')}
                      </label>
                      {attach && (
                        <details>
                          <summary>{t('预览沟通单', 'Preview checklist')}</summary>
                          <p style={{ whiteSpace: 'pre-line' }}>
                            {t('入口', 'Source')} · {source}
                            {'\n'}
                            {brief(input, result, l)}
                          </p>
                        </details>
                      )}
                      <label>
                        {t('咨询类型　', 'Enquiry type ')}
                        <select value={mode} onChange={(e) => setMode(e.target.value as 'device' | 'plan')}>
                          <option value="plan">{t('了解建设方案', 'Plan a kitchen')}</option>
                          <option value="device">{t('核对现有设备', 'Check my equipment')}</option>
                        </select>
                      </label>
                      {review === 'refresh' && attach && (
                        <p role="status">{t('正在更新建议…', 'Updating recommendations…')}</p>
                      )}
                      {review === 'confirm' && attach && (
                        <button className="ss-primary" onClick={() => setReview('none')}>
                          {t('我已重新核对建议', 'I reviewed the changes')}
                        </button>
                      )}
                    </>
                  )}
                  {!done && (
                    <Link className="ss-link" href={localeHref('/contact', locale)}>
                      {t('改用普通咨询，不附带选型信息', 'General enquiry without an assessment')} ↗
                    </Link>
                  )}
                  <InquiryForm
                    locale={locale}
                    phone={phone}
                    email={email}
                    available={canSubmit}
                    selector={attach ? { input, source, revision: result.revision } : undefined}
                    requireReview={review !== 'none' && attach}
                    onSelectionChange={() => setReview('refresh')}
                    onSelectorSuccess={(complete) => {
                      setDone(complete)
                      if (complete) event('receipt')
                    }}
                    mode={mode}
                    sourcePage={localeHref(selectorPath, locale)}
                    schoolContext
                    intent={mode === 'device' ? 'support' : 'solution'}
                  />
                </section>
              )}
            </>
          )}
          <div role="status" className="ss-error">
            {error}
          </div>
          <div className="ss-bar">
            {step === 0 ? (
              <small>{t('无需留电话即可查看', 'No phone required')}</small>
            ) : (
              <button onClick={() => move(step - 1)}>
                <ChevronLeft size={16} />
                {t('上一步', 'Back')}
              </button>
            )}
            {step > 0 && (
              <button className="ss-clear" onClick={reset}>
                {step === 3 && draft.scale === 'multi'
                  ? t('另做一份', 'Another site')
                  : t('重新开始', 'Reset')}
              </button>
            )}
            {step < 3 ? (
              <button className="ss-primary" onClick={next}>
                {step === 2 ? t('查看初步建议', 'See plan') : t('下一步', 'Next')}
                <ArrowRight size={17} />
              </button>
            ) : (
              <button onClick={() => move(1)}>{t('修改需求', 'Edit needs')}</button>
            )}
          </div>
        </article>
        <aside className="ss-card">
          {step === 0 ? (
            <>
              <Image className="ss-photo" src="/images/school-kitchen.webp" alt="" width={520} height={245} />
              <small>{t('快速体验', 'Try an example')}</small>
              <h3>{t('用示例看看结果', 'Sample plans')}</h3>
              <p>{t('以下为虚拟情境，可返回修改。', 'Explore these fictional scenarios.')}</p>
              {examples.map((ex, i) => (
                <button
                  key={i}
                  onClick={() => {
                    setDraft(ex)
                    setExample(true)
                    move(3)
                  }}
                >
                  {exampleTitles[i][l]} <ArrowRight size={16} />
                </button>
              ))}
              <h4>{t('您将获得', 'What you get')}</h4>
              <p>
                {t(
                  '可能复用的设备、要补齐的环节，以及与技术人员沟通前的准备清单。',
                  'A reuse assessment, next steps and a checklist for your technical review.',
                )}
              </p>
            </>
          ) : (
            <>
              <small>{t('本次选择', 'Your project')}</small>
              <h3>{draft.role && labels[draft.role][l]}</h3>
              <p>
                {draft.stage && labels[draft.stage][l]} · {draft.scale && labels[draft.scale][l]}
              </p>
              {goals.map((g) => (
                <p key={g}>{labels[g][l]}</p>
              ))}
              <h4>{t('温馨提示', 'Privacy')}</h4>
              <p>
                {t(
                  '不需要提交学校名称、学生资料、设备账号或现场视频。',
                  'No school names, student records, credentials or video required.',
                )}
              </p>
            </>
          )}
        </aside>
      </div>
    </div>
  )
}
