import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { localeHref, type Locale } from '@/lib/i18n'
import { homePageDefaults, type HomePageContent } from '@/content/page-content'
import { AnimatedNumber } from './animated-number'
import { MotionStagger } from './motion-reveal'

export function HomeCapabilities({ locale, content = homePageDefaults }: { locale: Locale; content?: HomePageContent }) {
  const en = locale === 'en'
  return (
    <section className="section home-school home-capabilities-dark" aria-labelledby="home-capabilities-title">
      <div className="container home-school__grid">
        <div className="home-school__copy">
          <p className="eyebrow">{en ? 'What we do' : '核心能力'}</p>
          <h2 id="home-capabilities-title">
            {en ? content.capabilitiesTitleEn : content.capabilitiesTitleZh}
          </h2>
          <p className="home-school__intro">
            {en ? content.capabilitiesIntroEn : content.capabilitiesIntroZh}
          </p>
          <MotionStagger as="ol" className="home-school__steps" stagger={0.07}>
            {content.milestones.map(milestone => (
              <li key={milestone.year}>
                <time dateTime={milestone.year}>{milestone.year}</time>
                <strong>{en ? milestone.titleEn : milestone.titleZh}</strong>
                <span>{en ? milestone.detailEn : milestone.detailZh}</span>
              </li>
            ))}
          </MotionStagger>
          <Link className="text-link" href={localeHref('/about#history', locale)}>
            {en ? 'Read our history' : '了解发展历程'} <ArrowUpRight size={17} />
          </Link>
          <div className="home-school__links">
            <Link className="text-link" href={localeHref('/research', locale)}>
              {en ? 'Technology & R&D' : '技术与研发'} <ArrowUpRight size={15} />
            </Link>
            <Link className="text-link" href={localeHref('/contact', locale)}>
              {en ? 'Talk to our team' : '联系技术团队'} <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
        <MotionStagger className="capability-stat-grid" stagger={0.09}>
          {content.strengths.map((item, index) => (
            <article className="capability-stat-card" key={`${item.valueEn}-${index}`}>
              <p className="capability-stat-card__value">
                <strong><AnimatedNumber value={en ? item.valueEn : item.valueZh} /></strong>
                <span>{en ? item.titleEn : item.titleZh}</span>
              </p>
              <p className="capability-stat-card__detail">{en ? item.detailEn : item.detailZh}</p>
            </article>
          ))}
        </MotionStagger>
      </div>
    </section>
  )
}
