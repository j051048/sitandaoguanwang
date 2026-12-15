import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { industryMeta, industryMetaEn, industrySlugs } from '@/lib/constants'
import { localeHref, type Locale } from '@/lib/i18n'

const milestones = [
  {
    year: '2002',
    title: { zh: '食品安全快检', en: 'Food-safety rapid testing' },
    detail: { zh: '自主研发食品安全快速检测仪', en: 'In-house rapid-testing instruments' },
  },
  {
    year: '2012',
    title: { zh: '海洋原位监测', en: 'In-situ marine monitoring' },
    detail: { zh: '海洋原位监测浮标与仪器国产化', en: 'Domestic in-situ buoys and analysers' },
  },
  {
    year: '2018',
    title: { zh: '江河湖海立体监测', en: 'Integrated water monitoring' },
    detail: { zh: '立体监测系统与大数据平台', en: 'Monitoring networks and data platforms' },
  },
  {
    year: '2022',
    title: { zh: '养殖尾水与数字环保', en: 'Aquaculture & digital environment' },
    detail: { zh: '养殖尾水、农业面源与感潮河段监测', en: 'Tail water, runoff and tidal reaches' },
  },
] as const

export function HomeCapabilities({ locale }: { locale: Locale }) {
  const en = locale === 'en'
  const labels = en ? industryMetaEn : industryMeta
  return (
    <section className="section home-school" aria-labelledby="home-capabilities-title">
      <div className="container home-school__grid">
        <div className="home-school__copy">
          <p className="eyebrow">{en ? 'What we do' : '核心能力'}</p>
          <h2 id="home-capabilities-title">
            {en ? 'From food-safety testing to marine monitoring' : '从食品安全快检，到海洋立体监测'}
          </h2>
          <p className="home-school__intro">
            {en
              ? 'Founded in 2002, Standards builds in-situ sensors, analysers, monitoring buoys and rapid-testing instruments for water environments and food safety.'
              : '斯坦道成立于2002年，围绕原位传感器、分析仪器、生态监测浮标与食品快速检测持续投入，形成陆海统筹的监测与检测能力。'}
          </p>
          <ol className="home-school__steps">
            {milestones.map(milestone => (
              <li key={milestone.year}>
                <time dateTime={milestone.year}>{milestone.year}</time>
                <strong>{milestone.title[locale]}</strong>
                <span>{milestone.detail[locale]}</span>
              </li>
            ))}
          </ol>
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
        <ul className="home-school__devices">
          {industrySlugs.map(slug => (
            <li key={slug}>
              <Link href={localeHref(`/solutions#${slug}`, locale)} className="home-device-link">
                <strong>{labels[slug]?.title || slug}</strong>
                <ArrowUpRight size={16} />
              </Link>
              {en && <span>{labels[slug]?.description}</span>}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
