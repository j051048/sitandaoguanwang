import { notFound } from 'next/navigation'
import { pageMetadata } from '@/lib/metadata'
import { getSettings } from '@/lib/catalog'
import { inquiryConfigured } from '@/lib/inquiry-config'
import { selectorEnabled, selectorPath } from '@/lib/school-selector/input'
import { localeHref, type Locale } from '@/lib/i18n'
import { Breadcrumbs } from '../site'
import { Assistant } from './assistant'
import './selector.css'

export function selectorMetadata(locale: Locale) {
  return pageMetadata(
    locale === 'en' ? 'School kitchen equipment selector' : '校园食安选型助手',
    locale === 'en'
      ? 'Review existing kitchen equipment and prepare a checklist before buying.'
      : '按现有条件评估留样、快检和食堂管理需求，生成可打印的沟通单。',
    localeHref(selectorPath, locale),
    '/images/school-kitchen.webp',
    locale,
    { zh: selectorPath, en: '/en' + selectorPath },
  )
}

export async function SelectorPage({ locale }: { locale: Locale }) {
  if (!selectorEnabled) notFound()
  const en = locale === 'en'
  const s = await getSettings()
  const school = localeHref('/solutions/school-food-safety', locale)
  return (
    <div className="ss-wrap">
      <div className="container">
        <Breadcrumbs
          locale={locale}
          items={[
            { label: en ? 'Solutions' : '解决方案', href: localeHref('/solutions', locale) },
            { label: en ? 'AI school kitchen' : 'AI 阳光智慧食堂', href: school },
            { label: en ? 'Equipment selector' : '校园食安选型助手' },
          ]}
        />
        <h1>{en ? 'School kitchen equipment selector' : '校园食安选型助手'}</h1>
        <noscript>
          <style>{'.ss-app{display:none}'}</style>
          <p>
            {en
              ? 'Enable JavaScript for interactive selection.'
              : '启用 JavaScript 可交互选型，也可直接查看配置或联系我们。'}
          </p>
          <a href={school + '#sample-selection'}>{en ? 'Compare sample equipment' : '对比留样设备'}</a> ·{' '}
          <a href={localeHref('/contact', locale)}>{en ? 'Contact us' : '联系我们'}</a>
        </noscript>
        <Assistant
          locale={locale}
          phone={s.phone}
          email={s.email}
          available={s.status !== 'unavailable' && inquiryConfigured()}
        />
      </div>
    </div>
  )
}
