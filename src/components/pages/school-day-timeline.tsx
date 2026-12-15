'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { localeHref, type Locale } from '@/lib/i18n'
import { schoolDayRoles, schoolDaySteps, type SchoolDayRole } from '@/data/school-day'
import './school-food-safety.css'

const copy = {
  title: { zh: '食堂一天怎么用', en: 'One school kitchen day' },
  intro: {
    zh: '从早上收货到傍晚台账，学校、监管和家长看到的是同一批记录的不同侧面。时间点是常见节奏，可按学校实际调整。',
    en: 'From receiving in the morning to the evening log, school teams, regulators and families read the same records from different angles. Times are typical and adjust to each school.',
  },
  tabs: { zh: '切换角色查看关注点', en: 'Switch role to see what each side checks' },
  record: { zh: '当日留痕：', en: 'Record: ' },
  guide: { zh: '查看相关操作指南', en: 'Read the related guide' },
  note: {
    zh: '流程为演示说明，不承诺自动上报监管平台；接入范围以双方约定为准。',
    en: 'This workflow is illustrative and does not promise automatic reporting to a regulator; integration scope is agreed per project.',
  },
}

function panelId() {
  return 'school-day-panel'
}

export function SchoolDayTimeline({ locale, ask }: { locale: Locale; ask: string }) {
  const en = locale === 'en'
  const [role, setRole] = useState<SchoolDayRole>('school')
  const [enhanced, setEnhanced] = useState(false)
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])

  useEffect(() => setEnhanced(true), [])

  const move = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    const last = schoolDayRoles.length - 1
    let next = index
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = index === last ? 0 : index + 1
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = index === 0 ? last : index - 1
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = last
    else return
    event.preventDefault()
    setRole(schoolDayRoles[next].id)
    tabRefs.current[next]?.focus()
  }

  return <section className="section container school-day-section" id="school-day" aria-labelledby="school-day-title">
    <div className="school-section-head"><h2 id="school-day-title">{copy.title[locale]}</h2><p>{copy.intro[locale]}</p></div>
    <div className="school-day-tabs" role="tablist" aria-label={copy.tabs[locale]}>
      {schoolDayRoles.map((item, index) => <button
        key={item.id}
        ref={element => { tabRefs.current[index] = element }}
        type="button"
        role="tab"
        id={'school-day-tab-' + item.id}
        aria-selected={role === item.id}
        aria-controls={panelId()}
        tabIndex={role === item.id ? 0 : -1}
        onClick={() => setRole(item.id)}
        onKeyDown={event => move(event, index)}
      >{item.label[locale]}</button>)}
    </div>
    <div className="school-day" role="tabpanel" id={panelId()} aria-labelledby={'school-day-tab-' + role} data-enhanced={enhanced ? '' : undefined} data-role={role}>
      <ol className="school-day__list">
        {schoolDaySteps.map(step => <li className="school-day__item" key={step.id} id={'school-day-' + step.id}>
          <time dateTime={'T' + step.time}>{step.time}</time>
          <article>
            <header><h3>{step.title[locale]}</h3></header>
            <p className="school-day__task">{step.task[locale]}</p>
            <dl className="school-day__roles">
              {schoolDayRoles.map(item => <div key={item.id} data-role={item.id} data-active={enhanced ? item.id === role : undefined}>
                <dt>{item.label[locale]}</dt><dd>{step[item.id][locale]}</dd>
              </div>)}
            </dl>
            <p className="school-day__output"><span>{copy.record[locale]}</span>{step.output[locale]}</p>
            {step.href && <Link className="text-link school-day__link" href={localeHref(step.href, locale)}>{copy.guide[locale]} <ArrowUpRight size={14} /></Link>}
          </article>
        </li>)}
      </ol>
    </div>
    <p className="school-day__note">{en
      ? 'Demo example: start with delivery A01, check the test record, then trace lunch samples and the daily log back to the delivery. The example does not represent a customer site.'
      : '演示示例：从收货批次 A01 查快检记录，再从午餐留样和当日台账回查这批食材。示例不代表真实客户项目。'}</p>
    <Link className="text-link" href={ask}>{en ? 'Book a walkthrough of this workflow' : '预约演示这套食堂流程'} <ArrowUpRight size={16} /></Link>
    <p className="school-day__note">{copy.note[locale]}</p>
  </section>
}
