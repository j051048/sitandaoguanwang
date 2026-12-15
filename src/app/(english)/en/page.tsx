import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { getCatalog, getHomeHighlights, getSettings } from '@/lib/catalog'
import { getHomePageContent } from '@/lib/page-content'
import { settingsForLocale } from '@/lib/settings-presentation'
import { pageMetadata } from '@/lib/metadata'
import { HomeApplications, HomeFlagship, HomeHero } from '@/components/home-intro'
import { HomeCapabilities } from '@/components/home-capabilities'
import { ContactBand } from '@/components/site'
export async function generateMetadata() {
  return pageMetadata(
    'Monitoring Instruments & Food-Safety Testing',
    'Xiamen Standards Scientific Instruments develops in-situ water-quality sensors, monitoring buoys, nutrient analysers and food-safety testing instruments.',
    '/en', undefined, 'en', { zh: '/', en: '/en' },
  )
}

export default async function EnglishOverviewPage() {
  const [catalog, settingsData, homeHighlights, home] = await Promise.all([getCatalog(), getSettings(), getHomeHighlights(), getHomePageContent()])
  const settings = settingsForLocale(settingsData, 'en')
  const flagship = catalog.products.find(product => product.slug === '422')
  return (
    <div lang="en" className="home-simple">
      <HomeHero locale="en" content={home} />
      <div className="container">
        <p className="translation-note">Product, solution and case content is currently shown in Chinese; our team can provide English documentation and quotations on request.</p>
      </div>
      {flagship && <HomeFlagship product={flagship} locale="en" />}
      <HomeApplications highlights={homeHighlights.items} locale="en" content={home} />
      <HomeCapabilities locale="en" content={home} />

      <section className="section" aria-labelledby="english-company-title">
        <div className="container reading-grid">
          <div className="prose">
            <h2 id="english-company-title">{home.aboutTitleEn}</h2>
            <p>{home.aboutCopyEn}</p>
            <Link className="text-link" href="/en/about">{home.companyLinkEn} <ArrowUpRight size={16} /></Link>
          </div>

          <aside className="info-aside">
            <h3>{home.internationalTitle}</h3>
            <p>{home.internationalText}</p>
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
        title={home.contactTitleEn}
        description={home.contactDescriptionEn}
        buttonText={home.contactButtonEn}
        href="/en/contact"
      />
    </div>
  )
}
