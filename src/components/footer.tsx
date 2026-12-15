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
              <Image src="/images/logo.webp" alt="ZHZ Tech" width={156} height={62} />
              <p>Intelligent Analytical Instruments &amp; <br />Digital Supervision Solutions Provider</p>
              <span>Technology shaping a safer future.</span>
            </div>
            <div>
              <h3>Explore</h3>
              {navigationEn.map(n => <Link key={n.href} href={href(n.href)}>{n.label}</Link>)}
            </div>
            <div>
              <h3>Services &amp; Support</h3>
              <Link href={href('/support')}>Engineering Services</Link>
              <Link href={`${href('/contact')}?intent=support`}>Technical Support</Link>
              <Link href={href('/contact')}>Inquiries</Link>
              <Link href={href('/privacy')}>Privacy Policy</Link>
              <Link href={href('/terms')}>Terms &amp; Conditions</Link>
            </div>
            <div className="footer-contact">
              <h3>Contact Us</h3>
              {s.phone && <a href={`tel:${s.phone}`}><Phone size={16} />{s.phone}</a>}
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
            <Image src="/images/logo.webp" alt="中合众科技" width={156} height={62} />
            <p>{s.companyName}</p>
          </div>
          <div>
            <h3>快捷入口</h3>
            <Link href="/support">专业服务与资料</Link>
            <Link href="/solutions/custom-development">定制开发</Link>
            <Link href="/research">技术与研发</Link>
            <Link href="/insights">新闻洞察</Link>
          </div>
          <div className="footer-contact">
            <h3><Link href="/contact">联系我们</Link></h3>
            {s.phone && <a href={`tel:${s.phone}`}><Phone size={16} />{s.phone}</a>}
            {s.email && <a href={`mailto:${s.email}`}><Mail size={16} />{s.email}</a>}
            {s.address && <p><MapPin size={17} /><span>{s.address}</span></p>}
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
