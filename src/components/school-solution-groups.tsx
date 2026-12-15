import { matchesSchoolGroup } from '@/lib/school-instrument'
import { localizeProduct } from '@/lib/content-i18n'
import { groupCatalogHref } from '@/data/school-solution-groups'
import Link from 'next/link'
import { ArrowUpRight, Boxes, CircuitBoard, MonitorSmartphone } from 'lucide-react'
import { schoolGroupInquiryHref, schoolGroupKindLabel, schoolGroupText, schoolSolutionGroups, type SchoolGroupKind } from '@/data/school-solution-groups'
import type { Locale } from '@/lib/i18n'
import { localeHref } from '@/lib/i18n'
import type { Product } from '@/payload-types'

const KIND_ICON: Record<SchoolGroupKind, typeof Boxes> = {
  platform: MonitorSmartphone,
  device: Boxes,
  integration: CircuitBoard,
}

/**
 * D01：校园六组能力与产品的统一展示。
 * 专题、方案页、选型入口、咨询都从这里取同一份分组数据，避免各页各写一套。
 */
export function SchoolSolutionGroups({ locale, products }: { locale: Locale; products: Product[] }) {
  return (
    <section className="section container school-groups" id="school-groups" aria-labelledby="school-groups-title">
      <div className="school-section-head">
        <h2 id="school-groups-title">{locale === 'en' ? 'Six groups, one school plan' : '六组能力，一套校园方案'}</h2>
        <p>
          {locale === 'en'
            ? 'Choose the functions your kitchen needs and check compatibility with your current equipment.'
            : '按食堂现有设备选择需要补充的环节，型号与接入条件可逐项咨询。'}
        </p>
      </div>
      <div className="school-group-grid">
        {schoolSolutionGroups.map((group) => {
          const text = schoolGroupText(group, locale)
          const Icon = KIND_ICON[group.kind]
          const linked = products.filter(p => matchesSchoolGroup(p, group)).map(p => localizeProduct(p, locale))
          return (
            <article className="school-group-card" id={"school-group-" + group.key} key={group.key}>
              <div className="school-group-card__head">
                <span className="school-icon"><Icon size={22} /></span>
                <span className={`school-group-kind school-group-kind--${group.kind}`}>{schoolGroupKindLabel(group.kind === 'device' && !linked.length ? 'integration' : group.kind, locale)}</span>
              </div>
              <h3>{text.name}</h3>
              <p>{text.capability}</p>
              <p className="school-group-card__scene">{text.scene}</p>
              {linked.length > 0 ? (
                <ul className="school-group-products">
                  {linked.map((product) => (
                    <li key={product.slug}>
                      <Link href={localeHref(`/products/${product.slug}`, locale)}>{product.title} <ArrowUpRight size={14} /></Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="school-group-card__pending">
                  {locale === 'en' ? 'Model and configuration are confirmed during onboarding.' : '型号与容量在接入时按现场确认。'}
                </p>
              )}
              <div className="school-group-card__links">
                <Link className="text-link" href={groupCatalogHref(group, locale)}>{locale === 'en' ? 'View options' : '查看配置'}</Link>
                <Link className="text-link" href={schoolGroupInquiryHref(group, locale)}>
                  {locale === 'en' ? 'Ask about this group' : '咨询这一组'} <ArrowUpRight size={15} />
                </Link>
                {group.sources.map((source) => (
                  <Link className="text-link school-group-source" key={source.href} href={localeHref(source.href, locale)}>
                    {locale === 'en' ? source.en : source.zh}
                  </Link>
                ))}
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
