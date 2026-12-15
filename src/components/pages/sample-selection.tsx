import { selectorEnabled, selectorPath } from '@/lib/school-selector/input'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { localeHref, type Locale } from '@/lib/i18n'
import { schoolSampleOptions } from '@/data/school-equipment'

export function SampleSelection({ locale }: { locale: Locale }) {
  const en = locale === 'en'
  const from = localeHref('/solutions/school-food-safety', locale) + '#sample-selection'
  return <section className="section container sample-selection" id="sample-selection">
    <div className="school-section-head">
      <h2>{en ? 'Choosing sample retention equipment' : '食堂留样设备怎么选？'}</h2>
      <p>{en ? 'Check which steps your kitchen already handles, from weighing and labelling to refrigerated storage.' : '先看食堂已有哪一环，再决定补充称重打签、冷藏存储，还是一起配置。'}</p>
    </div>
    <div className="sample-options">{schoolSampleOptions.map(option => {
      const title = option.title[locale]
      const scenario = option.fit[locale]
      const body = option.body[locale]
      const params = new URLSearchParams({ intent: 'product', mode: 'plan', subject: (en ? 'School kitchen | ' : '校园食堂｜') + title, from, context: 'school' })
      return <article key={option.image}>
        <Image sizes="(max-width: 600px) 26vw, 158px" src={'/images/school-sample-' + option.image} width={option.image === 'combined.png' ? 254 : 255} height={384} alt={title + (en ? ' illustration' : '示意图')} />
        <div><p className="sample-fit">{scenario}</p><h3>{title}</h3><p>{body}</p></div>
        <Link className="text-link" href={localeHref('/contact', locale) + '?' + params + '#inquiry-form'}>
          {en ? 'Ask about ' + title.toLowerCase() : '咨询' + title} <ArrowUpRight size={16} />
        </Link>
      </article>
    })}</div>
    <p className="source-note">{en ? 'Illustrations only. Confirm capacity, temperature controls and interfaces for the selected configuration.' : '图片为设备示意。容积、分格、温控和接口按所选配置核对。'}</p>
    {selectorEnabled && <div><Link className="text-link" prefetch={false} href={localeHref(selectorPath,locale)+'#sample'}>{locale==='en'?'Help me choose sample equipment':'帮我选留样设备'} <ArrowUpRight size={15}/></Link></div>}
    <Link className="text-link" href={localeHref('/support/school-kitchen', locale) + '#retention'}>{en ? 'Follow a sample through disposal' : '查看从称重到消样的操作步骤'} <ArrowUpRight size={16} /></Link>
  </section>
}
