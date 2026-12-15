import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { localeHref, type Locale } from '@/lib/i18n'
import { schoolQuestions } from '@/data/school-questions'
import './school-food-safety.css'

const copy = {
  eyebrow: { zh: '常见问题', en: 'Common questions' },
  title: { zh: '十个问题，先看答案边界', en: 'Ten questions, with the boundaries stated' },
  intro: {
    zh: '每一条都给出可执行的下一步，也写明平台不承诺什么。没有现场确认前，我们不用确定语气回答。',
    en: 'Each answer gives a practical next step and states what the platform does not promise. We avoid confident claims before a site is confirmed.',
  },
  boundary: { zh: '边界：', en: 'Boundary: ' },
  more: { zh: '了解详情', en: 'Read more' },
  note: {
    zh: '答案随现场与资料更新；涉及型号、容量和检测项目时，以产品资料与双方确认为准。',
    en: 'Answers are updated with the site and source material; model, capacity and test items follow product documentation and mutual confirmation.',
  },
  updated: { zh: '答案复核', en: 'Reviewed' },
  scope: {
    zh: '公开范围：本条问答为公开内容；内部依据、学校名称与未公开记录不进入页面。',
    en: 'Public scope: this answer is public; internal references, school names and unpublished records stay off the page.',
  },
}

export function SchoolQuestions({ locale }: { locale: Locale }) {
  const en = locale === 'en'
  const t = (value: Record<Locale, string>) => value[locale]

  return (
    <section className="section container school-q-section" id="school-questions" aria-labelledby="school-q-title">
      <div className="school-section-head">
        <div>
          <p className="eyebrow">{t(copy.eyebrow)}</p>
          <h2 id="school-q-title">{t(copy.title)}</h2>
        </div>
        <p className="school-section-head__note">{t(copy.intro)}</p>
      </div>
      <ol className="school-q-list">
        {schoolQuestions.map((item, index) => (
          <li key={item.id} id={'q-' + item.id}>
            <details className="school-q">
              <summary>
                <span className="school-q__index">{String(index + 1).padStart(2, '0')}</span>
                <span className="school-q__question">{t(item.q)}</span>
                <span className="school-q__toggle" aria-hidden="true" />
              </summary>
              <div className="school-q__body">
                <p>{t(item.answer)}</p>
                <p className="school-q__boundary">
                  <strong>{t(copy.boundary)}</strong>
                  {t(item.boundary)}
                </p>
                <p className="school-q__meta">
                  <time dateTime={item.updated}>{t(copy.updated)}：{item.updated}</time>
                  <span>{t(copy.scope)}</span>
                </p>
                <Link className="text-link" href={localeHref(item.href, locale)}>
                  {t(copy.more)} · {t(item.hrefLabel)} <ArrowUpRight size={13} aria-hidden="true" />
                </Link>
              </div>
            </details>
          </li>
        ))}
      </ol>
      <p className="school-q__note">{t(copy.note)}</p>
    </section>
  )
}
