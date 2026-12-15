import Link from 'next/link'
import { termsContent } from '@/content/terms'
import { localeHref, type Locale } from '@/lib/i18n'

export function TermsPage({ locale }: { locale: Locale }) {
  const content = termsContent[locale]
  const en = locale === 'en'

  return (
    <section className="section legal-page">
      <div className="container">
        <div className="page-heading">
          <div className="breadcrumbs">
            <Link href={localeHref('/', locale)}>{en ? 'Home' : '首页'}</Link>
            <span>/</span>
            <span>{content.title}</span>
          </div>
          <h1>{content.title}</h1>
          <p className="lead">{content.intro}</p>
        </div>
        <div className="prose legal-copy">
          <p className="legal-effective">{content.effective}</p>
          {content.sections.map((section) => (
            <section key={section.title}>
              <h2>{section.title}</h2>
              {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            </section>
          ))}
        </div>
      </div>
    </section>
  )
}
