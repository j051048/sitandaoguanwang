import Link from 'next/link'
import Image from 'next/image'
import { Phone, Mail, MapPin } from 'lucide-react'
import { navigationEn } from '@/lib/constants'
import type { SiteSettings } from '@/lib/catalog'
import { settingsForLocale, securityRegistrationCode } from '@/lib/settings-presentation'
import { localeHref, type Locale } from '@/lib/i18n'

// 版权年份在模块作用域读取一次：缓存组件（Cache Components）不允许在渲染期读取当前时间。
const copyrightYear = new Date().getFullYear()

export function Footer({ settings, locale }: { settings: SiteSettings; locale: Locale }) {
  const s = settingsForLocale(settings, locale)
  const registrationCode = securityRegistrationCode(s.securityRegistration)

  if (locale === 'en') {
    const href = (path: string) => localeHref(path, 'en')
    return (
      <footer className="footer">
        <div className="container">
          <div className="footer-main">
            <div className="footer-brand">
              <Image className="footer-logo" src="/spaq/brand/footer-logo-dark.webp" alt="Standards" width={180} height={47} />
              <Image className="footer-logo footer-logo-print" src="/spaq/brand/header-logo.webp" alt="" aria-hidden="true" width={180} height={47} />
              <p>Marine Ecological Monitoring &amp; <br />Food-Safety Testing Solutions</p>
              <span>Clearer waters. Bluer oceans. Safer food.</span>
            </div>
            <div>
              <h3>Explore</h3>
              <Link href={href('/')}>Home</Link>
              {navigationEn.map(n => <Link key={n.href} href={href(n.href)}>{n.label}</Link>)}
              <Link href={href('/solutions')}>Solutions</Link>
            </div>
            <div>
              <h3>Services &amp; Support</h3>
              <Link href={href('/support')}>Service &amp; Support</Link>
              <Link href={`${href('/contact')}?intent=support`}>Technical Support</Link>
              <Link href={href('/privacy')}>Privacy Policy</Link>
              <Link href={href('/terms')}>Terms &amp; Conditions</Link>
            </div>
            <div className="footer-contact">
              <h3>Contact Us</h3>
              {s.phone && <a href={`tel:${s.phone}`}><Phone size={16} />{s.phone}</a>}
              {s.salesPhone && <a href={`tel:${s.salesPhone}`}><Phone size={16} />Sales: {s.salesPhone}</a>}
              {s.email && <a href={`mailto:${s.email}`}><Mail size={16} />{s.email}</a>}
              {s.address && <p><MapPin size={17} /><span>{s.address}</span></p>}
            </div>
          </div>
          <div className="footer-bottom">
            <span>&copy; {copyrightYear} {s.companyName} All rights reserved.</span>
            {s.icp && <a href="https://beian.miit.gov.cn/" target="_blank" rel="noreferrer">{s.icp}</a>}
            {registrationCode && <a href={`https://beian.mps.gov.cn/#/query/webSearch?code=${registrationCode}`} target="_blank" rel="noreferrer">闽公网安备 {registrationCode}号</a>}
          </div>
        </div>
      </footer>
    )
  }

  return (
    <footer className="footer compact-footer">
      <div className="container">
        <div className="footer-main">
          <div className="footer-brand">
            <Image className="footer-logo" src="/spaq/brand/footer-logo-dark.webp" alt="斯坦道" width={180} height={47} />
            <Image className="footer-logo footer-logo-print" src="/spaq/brand/header-logo.webp" alt="" aria-hidden="true" width={180} height={47} />
            <p>{s.companyName}<br />{s.partnerName}</p>
            <span>让中国的水更清、海更蓝、食品更安全</span>
          </div>
          <div>
            <h3>快捷入口</h3>
            <Link href="/">首页</Link>
            <Link href="/products">产品中心</Link>
            <Link href="/solutions">解决方案</Link>
            <Link href="/cases">典型案例</Link>
            <Link href="/insights">公司新闻</Link>
            <Link href="/about">关于我们</Link>
            <Link href="/research">技术与研发</Link>
            <Link href="/support">服务与支持</Link>
          </div>
          <div className="footer-contact">
            <h3><Link href="/contact">联系我们</Link></h3>
            {s.hotline && <a href={`tel:${s.hotline}`}><Phone size={16} />全国热线：{s.hotline}</a>}
            {s.salesPhone && <a href={`tel:${s.salesPhone}`}><Phone size={16} />销售热线：{s.salesPhone}</a>}
            {s.email && <a href={`mailto:${s.email}`}><Mail size={16} />{s.email}</a>}
            {s.address && <p><MapPin size={17} /><span>{s.address}</span></p>}
            {s.fax && <p>传真：{s.fax}</p>}
          </div>
        </div>
        <div className="footer-bottom">
          <span>&copy; {copyrightYear} {s.companyName}</span>
          <Link href="/privacy">隐私声明</Link>
          <Link href="/terms">服务条款</Link>
          {s.icp && <a href="https://beian.miit.gov.cn/" target="_blank" rel="noreferrer">{s.icp}</a>}
          {registrationCode && <a href={`https://beian.mps.gov.cn/#/query/webSearch?code=${registrationCode}`} target="_blank" rel="noreferrer">闽公网安备 {registrationCode}号</a>}
        </div>
      </div>
    </footer>
  )
}
