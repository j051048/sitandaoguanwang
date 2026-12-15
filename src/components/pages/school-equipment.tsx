import { selectorEnabled, selectorPath } from '@/lib/school-selector/input'
import type { Product } from '@/payload-types'
import { productImageOf } from '@/lib/catalog'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { localeHref, type Locale } from '@/lib/i18n'
import { schoolEquipment } from '@/data/school-equipment'
import { schoolOperationTopics, schoolOperationText } from '@/data/school-operations'
import './school-food-safety.css'

function SensorPatrolSchematic({ id }: { id: string }) {
  return (
    <span className="school-kit-schematic" aria-hidden="true">
      <svg viewBox="0 0 160 116" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="4" y="4" width="152" height="108" rx="8" fill="#F2F8FC" stroke="#CFE1EC" />
        <path d="M18 88H142" stroke="#D7E6F0" strokeDasharray="3 3" />
        {id === 'sensor' ? (
          <>
            {/* 温湿度传感器主机 */}
            <rect x="26" y="24" width="54" height="66" rx="8" fill="#FFFFFF" stroke="#2D6E9E" strokeWidth="1.5" />
            <rect x="34" y="33" width="38" height="24" rx="4" fill="#E6F4FC" stroke="#7EB3D8" />
            <path d="M39 48L46 41L53 46L65 37" stroke="#0075AD" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="44" cy="71" r="3.5" fill="#189B70" />
            <line x1="52" y1="71" x2="68" y2="71" stroke="#8FB4CC" strokeWidth="2" strokeLinecap="round" />
            <line x1="36" y1="80" x2="68" y2="80" stroke="#C5DAE8" strokeWidth="1.6" strokeLinecap="round" />
            {/* 无线信号弧 */}
            <path d="M87 38C92 42 92 50 87 54" stroke="#189B70" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M93 33C101 40 101 52 93 59" stroke="#7BC7AC" strokeWidth="1.4" strokeLinecap="round" />
            {/* 巡更点与巡更棒 */}
            <circle cx="118" cy="42" r="14" fill="#FFFFFF" stroke="#2D6E9E" strokeWidth="1.5" />
            <circle cx="118" cy="42" r="6" fill="#E6F4FC" stroke="#0075AD" strokeWidth="1.4" />
            <rect x="108" y="64" width="22" height="28" rx="6" transform="rotate(-18 108 64)" fill="#18496B" />
            <circle cx="118" cy="72" r="2.5" fill="#4CE0B3" />
          </>
        ) : (
          <>
            {/* 便携快检仪器线框示意 */}
            <rect x="36" y="22" width="88" height="72" rx="8" fill="#FFFFFF" stroke="#2D6E9E" strokeWidth="1.5" />
            <rect x="46" y="31" width="68" height="34" rx="4" fill="#E6F4FC" stroke="#7EB3D8" />
            <path d="M54 55L66 43L78 50L96 37L106 44" stroke="#0075AD" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="48" y="73" width="18" height="10" rx="2" fill="#DDF3EA" stroke="#189B70" />
            <rect x="72" y="73" width="38" height="4" rx="2" fill="#BFD6E6" />
            <rect x="72" y="80" width="26" height="4" rx="2" fill="#D5E5F0" />
          </>
        )}
      </svg>
    </span>
  )
}

export function SchoolEquipment({ locale, models, askFit }: { locale: Locale; models: Product[]; askFit: string }) {
  const en = locale === 'en'
  return <div className="school-kit">
    <div className="school-kit-grid">{schoolEquipment.map(item => {
      const src = item.image ? '/images/' + item.image + (item.id === 'sample' ? '.jpg' : item.id === 'cabinet' ? '.png' : '.webp')
        : item.id === 'test' && models.length ? productImageOf(models[0]) : ''
      return <div key={item.id} id={'device-' + item.id}>
        {src ? <Image src={src} alt="" width={160} height={116} /> : <SensorPatrolSchematic id={item.id} />}
        <div><h3>{en ? item.en : item.zh}</h3><p>{en ? item.useEn : item.use}</p>
          {item.id === 'morning' && <Link className="school-kit-product-link" href={localeHref('/products/school-morning-check', locale) + '?context=school'}>{en ? 'Product details' : '查看产品详情'} <ArrowUpRight size={13} /></Link>}
          {item.id === 'kitchen' && <Link className="school-kit-product-link" href={localeHref('/products/school-edge-box', locale) + '?context=school'}>{en ? 'Product details' : '查看产品详情'} <ArrowUpRight size={13} /></Link>}
          {item.id === 'sample' && <Link className="school-kit-product-link" href={localeHref('/products/school-sample-station', locale) + '?context=school'}>{en ? 'Product details' : '查看产品详情'} <ArrowUpRight size={13} /></Link>}
          {item.id === 'cabinet' && <>
            <Link className="school-kit-product-link" href={localeHref('/products/school-sample-cabinet', locale) + '?context=school'}>{en ? 'Cabinet details' : '留样柜详情'} <ArrowUpRight size={13} /></Link>
            <Link className="school-kit-product-link" href={localeHref('/products/school-sample-workstation', locale) + '?context=school'}>{en ? 'All-in-one workstation' : '一体式留样工作站'} <ArrowUpRight size={13} /></Link>
          </>}
          {item.id === 'test' && (models.length ? models.map(model =>
            <Link key={model.id} className="school-kit-product-link" href={localeHref('/products/' + model.slug, locale) + '?context=school'}>
              {model.model || model.title} <ArrowUpRight size={13} aria-hidden="true" />
            </Link>) : <Link href={askFit} className="text-link">{en ? 'Ask about equipment' : '咨询设备选型'}</Link>)}
        </div>
      </div>
    })}</div>
  </div>
}

/**
 * Sidebar fold for the products index: the school-kitchen bundle reads as a
 * compact scenario entry under the category list instead of a promoted banner.
 */
export function SchoolEquipmentSidebar({ locale }: { locale: Locale }) {
  const en = locale === 'en'
  const href = localeHref('/solutions/school-food-safety', locale)
  return <section className="school-sidebar-kit" aria-labelledby="school-sidebar-kit-title">
    <p className="school-sidebar-kit__eyebrow">{en ? 'Scenario bundle' : '场景配置'}</p>
    <h3 className="school-sidebar-kit__title" id="school-sidebar-kit-title">{en ? 'School kitchen equipment' : '校园食堂配套设备'}</h3>
    <p className="school-sidebar-kit__note">{en ? 'Configured per school, one shared record.' : '按校组合，接入同一份台账。'}</p>
    <ul className="school-sidebar-kit__list">{schoolEquipment.map(item => <li key={item.id}>
      <Link href={href + '#device-' + item.id}>{en ? item.en : item.zh}<ArrowUpRight size={12} aria-hidden="true" /></Link>
    </li>)}</ul>
    <Link className="text-link" href={href + '#sample-selection'}>{en ? 'Sample storage options' : '留样柜与留样仪选型'} <ArrowUpRight size={13} /></Link>
    {selectorEnabled && <div><Link className="text-link" prefetch={false} href={localeHref(selectorPath,locale)+'#products'}>{locale==='en'?'Can I keep existing equipment?':'已有设备能沿用吗？'} <ArrowUpRight size={15}/></Link></div>}
    <Link className="school-sidebar-kit__more" href={href + '#school-equipment'}>{en ? 'Configuration guide' : '查看配置方案'} <ArrowUpRight size={13} aria-hidden="true" /></Link>
  </section>
}


export function SchoolOperations({ locale }: { locale: Locale }) {
  const en = locale === 'en'
  return <section className="section container school-operations"><div className="school-section-head"><h2>{en ? 'Kitchen operations and records' : '食堂业务与管理台账'}</h2><p>{en ? 'Choose a task to see what the team records and who reviews it.' : '按工作环节查看由谁操作、留下哪些记录，以及出现差异时如何复核。'}</p></div>
    <div className="school-operations-grid"><div>{schoolOperationTopics.map((topic, index) => {
      const text = schoolOperationText(topic, locale)
      return <details key={topic.id} open={index === 0}><summary>{text.title}</summary><p>{text.body}</p></details>
    })}</div>
    <div className="school-record-flow" aria-label={en ? 'Records for one service day' : '一个供餐日的记录'}>
      <span>{en ? 'A school service day' : '一个供餐日'}</span>
      {[['收货验收', 'Receive'], ['食材快检', 'Test'], ['留样入柜', 'Retain'], ['菜单公示', 'Publish']].map(([zh, english], index) => <div key={zh}><b>{String(index + 1).padStart(2, '0')}</b><strong>{en ? english : zh}</strong><small>{index === 0 ? (en ? 'batch · documents' : '批次 · 票证') : index === 1 ? (en ? 'task · result' : '任务 · 结果') : index === 2 ? (en ? 'label · cabinet' : '标签 · 柜位') : (en ? 'menu · feedback' : '菜单 · 反馈')}</small></div>)}
      <p>{en ? 'Look up a test by ingredient batch, a sample by dish and meal period, and the published menu by date.' : '查检测看食材批次，查留样看菜品和餐次，查公示看供餐日期。'}</p>
    </div></div>
  </section>
}
