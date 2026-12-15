import { localeHref, type Locale } from '@/lib/i18n'
import Link from 'next/link'
import { schoolDirectoryGroups, schoolDirectoryGroupText } from '@/data/school-directory'

export function directoryEntry(locale: Locale) {
  const entries = schoolDirectoryGroups.map(group => Object.values(schoolDirectoryGroupText(group, locale)).join(' '))
  return {
    title: locale === 'en' ? 'School kitchen equipment directory' : '校园食堂配套设备目录',
    description: locale === 'en' ? 'Explore 25 equipment options in five areas.' : '按食堂工作环节查找五类配套设备，共 25 项可选配置。',
    href: localeHref('/solutions/school-food-safety', locale) + '#school-directory',
    searchText: ('校园食堂配套设备目录 school kitchen equipment ' + entries.join(' ')).toLowerCase(),
  }
}

export function SchoolDirectory({ locale }: { locale: Locale }) {
  const en = locale === 'en'
  const entry = directoryEntry(locale)
  return <section id="school-directory" className="container school-faq" style={{ scrollMarginTop: 110 }}>
    <h2>{entry.title}</h2>
    <p>{entry.description} {en ? 'Select according to your site and existing equipment.' : '可按已有设备和现场条件组合选配。'}</p>
    {schoolDirectoryGroups.map(group => {
      const text = schoolDirectoryGroupText(group, locale)
      return <details key={group.key}>
        <summary>{text.name}</summary><p>{text.text}</p>
      </details>
    })}
    <Link className="text-link" href="#school-equipment">{en ? 'Plan equipment integration' : '查看设备配置与接入方式'} ↗</Link>
  </section>
}
