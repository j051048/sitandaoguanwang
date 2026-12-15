import { MapPin, MessageCircle, Phone, PhoneCall, Printer } from 'lucide-react'
import { ContactForm } from '@/components/spaq/contact-form'
import { PageBanner } from '@/components/spaq/page-banner'
import { spaqMetadata } from '@/lib/spaq-meta'
import { spaqBrand, spaqBanner } from '@/lib/spaq-site'

export const metadata = spaqMetadata({
  title: '联系我们',
  description: '联系厦门斯坦道科学仪器股份有限公司：全国热线 400-855-8955，销售热线 18655409318。',
  path: '/contact',
})

export default function ContactPage() {
  return (
    <>
      <PageBanner
        image={spaqBanner.about}
        alt="联系斯坦道"
        crumbs={[{ label: '联系我们' }]}
      />
      <div className="spq-page-content">
        <div className="spq-container">
          <h1 className="spq-sr-only">联系我们</h1>
          <div className="spq-contact-layout">
            <section className="spq-contact-info" aria-labelledby="contact-info-title">
              <h2 id="contact-info-title">联系我们</h2>
              <p>{spaqBrand.companyName}</p>
              <div className="spq-contact-item">
                <MapPin aria-hidden="true" size={18} />
                <div>
                  <strong>公司地址</strong>
                  <p>{spaqBrand.address}</p>
                </div>
              </div>
              <div className="spq-contact-item">
                <PhoneCall aria-hidden="true" size={18} />
                <div>
                  <strong>销售热线</strong>
                  <a href={`tel:${spaqBrand.salesPhone}`}>{spaqBrand.salesPhone}</a>
                </div>
              </div>
              <div className="spq-contact-item">
                <Phone aria-hidden="true" size={18} />
                <div>
                  <strong>全国热线</strong>
                  <a href={`tel:${spaqBrand.hotline}`}>{spaqBrand.hotline}</a>
                  <p>{spaqBrand.hotlineNote}</p>
                </div>
              </div>
              <div className="spq-contact-item">
                <Printer aria-hidden="true" size={18} />
                <div>
                  <strong>传真</strong>
                  <p>{spaqBrand.fax}</p>
                </div>
              </div>
              <div className="spq-contact-item">
                <MessageCircle aria-hidden="true" size={18} />
                <div>
                  <strong>合作公司</strong>
                  <p>{spaqBrand.partnerName}</p>
                </div>
              </div>
              <div className="spq-contact-qr">
                <img src={spaqBrand.wechatQr} alt="斯坦道官方微信二维码" width={86} height={86} />
                <span>
                  官方微信
                  <br />
                  扫码关注斯坦道
                </span>
              </div>
            </section>
            <section className="spq-contact-form-wrap" aria-labelledby="contact-form-title">
              <h2 id="contact-form-title">在线咨询</h2>
              <p>请填写您的需求，我们会在收到后尽快与您联系。</p>
              <ContactForm />
            </section>
          </div>
        </div>
      </div>
    </>
  )
}
