import Link from 'next/link'
import { spaqAuxNav, spaqBrand, spaqFooterNav } from '@/lib/spaq-site'

export function SiteFooter() {
  return (
    <footer className="spq-footer">
      <div className="spq-footer-inner">
        <div className="spq-footer-top">
          <div className="spq-footer-brand">
            <p className="spq-footer-company">{spaqBrand.companyName}</p>
            <p className="spq-footer-partner">{spaqBrand.partnerName}</p>
            <nav className="spq-footer-nav" aria-label="页脚导航">
              {spaqFooterNav.map(item => (
                <Link key={item.href} href={item.href}>
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
          <img
            src={spaqBrand.footerLogo}
            alt="斯坦道"
            className="spq-footer-logo"
            width={1494}
            height={390}
            loading="lazy"
          />
        </div>

        <div className="spq-footer-main">
          <div className="spq-footer-contact">
            <h2>联系我们</h2>
            <p>公司地址：{spaqBrand.address}</p>
            <p>
              海洋监测浮标与仪器 销售热线：
              <a href={`tel:${spaqBrand.salesPhone}`}>{spaqBrand.salesPhone}</a>
            </p>
            <p>
              全国热线：
              <a href={`tel:${spaqBrand.hotline}`}>{spaqBrand.hotline}</a>
            </p>
            <p>传真：{spaqBrand.fax}</p>
          </div>
          <div className="spq-footer-qr">
            <img src={spaqBrand.wechatQr} alt="斯坦道官方微信二维码" width={95} height={95} loading="lazy" />
            <span>官方微信</span>
          </div>
        </div>

        <div className="spq-footer-bottom">
          <nav aria-label="辅助导航">
            {spaqAuxNav.map(item => (
              <Link key={item.href} href={item.href}>
                {item.label}
              </Link>
            ))}
          </nav>
          <p>
            {spaqBrand.copyright} All Rights Reserved.{' '}
            <a href="https://beian.miit.gov.cn/" target="_blank" rel="noreferrer">
              {spaqBrand.icp}
            </a>
          </p>
        </div>
      </div>
    </footer>
  )
}
