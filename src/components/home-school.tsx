import { selectorEnabled, selectorPath } from '@/lib/school-selector/input'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { localeHref, type Locale } from '@/lib/i18n'
import { schoolDaySteps } from '@/data/school-day'
import { schoolEquipment } from '@/data/school-equipment'

const homeStepIds = ['receiving', 'testing', 'retention', 'ledger']
const homeSteps = homeStepIds.flatMap(id => schoolDaySteps.filter(step => step.id === id))

export function HomeSchoolKit({ locale }: { locale: Locale }) {
  const en = locale === 'en'
  return <section className="section home-school" aria-labelledby="home-school-title">
    <div className="container home-school__grid">
      <div className="home-school__copy">
        <p className="eyebrow">{en ? 'School food safety' : '校园食安'}</p>
        <h2 id="home-school-title">{en ? 'One kitchen, six devices, one record' : '一间食堂，六类设备，一份台账'}</h2>
        <p className="home-school__intro">{en
          ? 'Receiving, staff checks, ingredient tests, sample retention, patrols and menus land in the same batch record. Start from the kitchen you have, then add what is missing.'
          : '按一天的工作流程，核对现有设备。'}</p>
        <ol className="home-school__steps">
          {homeSteps.map(step => <li key={step.id}>
            <time dateTime={'T' + step.time}>{step.time}</time>
            <strong>{step.title[locale]}</strong>
            {en && <span>{step.output[locale]}</span>}
          </li>)}
        </ol>
        <Link className="text-link" href={localeHref('/solutions/school-food-safety', locale)}>
          {en ? 'See the school kitchen plan' : '查看校园食安方案'} <ArrowUpRight size={17} />
        </Link>
        <div className="home-school__links">
          <Link className="text-link" href={localeHref('/support/school-kitchen', locale)}>{en ? 'School kitchen guide' : '食堂操作指南'} <ArrowUpRight size={15} /></Link>
          <Link className="text-link" href={localeHref('/contact', locale) + '?intent=solution&mode=demo&context=school'}>{en ? 'Book a demo' : '预约演示'} <ArrowUpRight size={15} /></Link>
        </div>
        {selectorEnabled && <div><Link className="text-link" prefetch={false} href={localeHref(selectorPath,locale)+'#home'}>{locale==='en'?'Plan my kitchen':'看看我的食堂怎么配'} <ArrowUpRight size={15}/></Link></div>}
      </div>
      <ul className="home-school__devices">
        {schoolEquipment.map(item => <li key={item.id}>
          <Link href={localeHref('/solutions/school-food-safety', locale) + '#device-' + item.id} className="home-device-link">
            <strong>{item[locale]}</strong><ArrowUpRight size={16} />
          </Link>
          {en && <span>{item.useEn}</span>}
        </li>)}
      </ul>
    </div>
  </section>
}
