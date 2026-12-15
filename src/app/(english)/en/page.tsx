import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { getCatalog, getHomeHighlights, getSettings } from '@/lib/catalog'
import { settingsForLocale } from '@/lib/settings-presentation'
import { pageMetadata } from '@/lib/metadata'
import { HomeApplications, HomeHero } from '@/components/home-intro'
import { HomeCapabilities } from '@/components/home-capabilities'
import { ContactBand } from '@/components/site'
export const metadata = pageMetadata(
  'Monitoring Instruments & Food-Safety Testing',
  'Xiamen Standards Scientific Instruments develops in-situ water-quality sensors, monitoring buoys, nutrient analysers and food-safety testing instruments.',
  '/en', undefined, 'en', { zh: '/', en: '/en' },
)

export default async function EnglishOverviewPage() {
  const [, settingsData, homeHighlights] = await Promise.all([getCatalog(), getSettings(), getHomeHighlights()])
  const settings = settingsForLocale(settingsData, 'en')
  return (
    <div lang="en" className="home-simple">
      <HomeHero locale="en" />
      <div className="container">
        <p className="translation-note">Product, solution and case content is currently shown in Chinese; our team can provide English documentation and quotations on request.</p>
      </div>
      <HomeApplications highlights={homeHighlights.items} locale="en" />
      <HomeCapabilities locale="en" />

      <section className="section" aria-labelledby="english-company-title">
        <div className="container reading-grid">
          <div className="prose">
            <h2 id="english-company-title">About Standards</h2>
            <p>Xiamen Standards Scientific Instruments Co., Ltd. was founded in 2002. We develop in-situ water-quality sensors, nutrient analysers, ecological monitoring buoys and underway water-quality instruments.</p>
            <p>Our food-safety rapid-testing instruments and digital supervision platforms serve laboratories, markets, catering teams and emergency-response organisations.</p>
            <Link className="text-link" href="/en/about">Company and capabilities <ArrowUpRight size={16} /></Link>
          </div>

          <aside className="info-aside">
            <h3>International Inquiries</h3>
            <p>We welcome technical collaboration, OEM inquiries, and procurement discussions.</p>
            {settings.phone && <p><strong>Phone:</strong><br /><a href={`tel:${settings.phone}`}>{settings.phone}</a></p>}
            {settings.email && <p><strong>Email:</strong><br /><a href={`mailto:${settings.email}`}>{settings.email}</a></p>}
            {settings.address && <p><strong>Headquarters:</strong><br />{settings.address}</p>}
            {settings.labAddress && <p><strong>R&amp;D Laboratory:</strong><br />{settings.labAddress}</p>}
            <Link className="text-link" href="/en/contact">
              Send Message <ArrowUpRight size={16} />
            </Link>
          </aside>
        </div>
      </section>

      <ContactBand
        locale="en"
        title="Clearer waters. Bluer seas. Safer food."
        description="Tell us about your monitoring or testing requirements, and we will work out a suitable instrument and delivery path with you."
        buttonText="Get in Touch"
        href="/en/contact"
      />
    </div>
  )
}
