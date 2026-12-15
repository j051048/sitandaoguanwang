import { cacheLife, cacheTag } from 'next/cache'
import { safeImageOf } from './content-image'
import { getCMS } from './catalog'
import {
  aboutPageDefaults,
  homePageDefaults,
  legalPageDefaults,
  researchPageDefaults,
  supportPageDefaults,
  type AboutPageContent,
  type HomePageContent,
  type LegalPageContent,
  type LegalSection,
  type ResearchPageContent,
  type SupportPageContent,
} from '@/content/page-content'

export type {
  AboutPageContent,
  HomePageContent,
  LegalPageContent,
  LegalSection,
  ResearchPageContent,
  SupportPageContent,
}

type Row = Record<string, unknown>
type PageSlug = 'home-page' | 'about-page' | 'research-page' | 'support-page' | 'legal-pages'

type GlobalReader = {
  findGlobal(args: { slug: string; depth?: number; overrideAccess?: boolean }): Promise<unknown>
}

const imageOrigin = process.env.NEXT_PUBLIC_SITE_URL

function txt(doc: Row, key: string, fallback = ''): string {
  const value = doc[key]
  return typeof value === 'string' ? value : fallback
}

function n(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : 0
}

function rows(value: unknown): Row[] | null {
  return Array.isArray(value) ? value as Row[] : null
}

function image(doc: Row, imageKey: string, pathKey: string, fallback: string): string {
  return safeImageOf({
    image: doc[imageKey],
    imagePath: typeof doc[pathKey] === 'string' ? doc[pathKey] as string : undefined,
  }, imageOrigin, fallback)
}

function rowImage(row: Row, imageKey: string, pathKey: string): string {
  return safeImageOf({
    image: row[imageKey],
    imagePath: typeof row[pathKey] === 'string' ? row[pathKey] as string : undefined,
  }, imageOrigin, '')
}

async function readGlobal(slug: PageSlug): Promise<Row | null> {
  if (!process.env.DATABASE_URL) return null
  try {
    const cms = await getCMS()
    const reader = cms as unknown as GlobalReader
    const doc = await reader.findGlobal({ slug, depth: 2, overrideAccess: false })
    return (doc && typeof doc === 'object' ? doc : null) as Row | null
  } catch {
    // The public site keeps rendering the documented defaults if the CMS is unavailable.
    return null
  }
}

function mapHome(doc: Row | null): HomePageContent {
  const d = doc ?? {}
  const defaultStrengths = homePageDefaults.strengths
  const strengths = rows(d.strengths)?.map(row => ({
    valueZh: txt(row, 'valueZh'),
    valueEn: txt(row, 'valueEn'),
    titleZh: txt(row, 'titleZh'),
    titleEn: txt(row, 'titleEn'),
    detailZh: txt(row, 'detailZh'),
    detailEn: txt(row, 'detailEn'),
  })) ?? defaultStrengths
  const milestones = rows(d.milestones)?.map(row => ({
    year: txt(row, 'year'),
    titleZh: txt(row, 'titleZh'),
    titleEn: txt(row, 'titleEn'),
    detailZh: txt(row, 'detailZh'),
    detailEn: txt(row, 'detailEn'),
  })) ?? homePageDefaults.milestones
  const credentials = rows(d.credentials)?.map(row => ({
    textZh: txt(row, 'textZh'),
    textEn: txt(row, 'textEn'),
  })) ?? homePageDefaults.credentials
  const featuredCases = rows(d.featuredCases)?.map(row => String(row.slug ?? row.id ?? '')).filter(Boolean)
    ?? homePageDefaults.featuredCaseSlugs

  return {
    ...homePageDefaults,
    seoTitle: txt(d, 'seoTitle', homePageDefaults.seoTitle),
    seoDescription: txt(d, 'seoDescription', homePageDefaults.seoDescription),
    heroImage: image(d, 'heroImage', 'heroImagePath', homePageDefaults.heroImage),
    heroImageAltZh: txt(d, 'heroImageAltZh', homePageDefaults.heroImageAltZh),
    heroImageAltEn: txt(d, 'heroImageAltEn', homePageDefaults.heroImageAltEn),
    heroTrustZh: txt(d, 'heroTrustZh', homePageDefaults.heroTrustZh),
    heroTrustEn: txt(d, 'heroTrustEn', homePageDefaults.heroTrustEn),
    heroTitleZh: txt(d, 'heroTitleZh', homePageDefaults.heroTitleZh),
    heroTitleEn: txt(d, 'heroTitleEn', homePageDefaults.heroTitleEn),
    heroDescriptionZh: txt(d, 'heroDescriptionZh', homePageDefaults.heroDescriptionZh),
    heroDescriptionEn: txt(d, 'heroDescriptionEn', homePageDefaults.heroDescriptionEn),
    heroPrimaryLabelZh: txt(d, 'heroPrimaryLabelZh', homePageDefaults.heroPrimaryLabelZh),
    heroPrimaryLabelEn: txt(d, 'heroPrimaryLabelEn', homePageDefaults.heroPrimaryLabelEn),
    heroPrimaryHref: txt(d, 'heroPrimaryHref', homePageDefaults.heroPrimaryHref),
    heroSecondaryLabelZh: txt(d, 'heroSecondaryLabelZh', homePageDefaults.heroSecondaryLabelZh),
    heroSecondaryLabelEn: txt(d, 'heroSecondaryLabelEn', homePageDefaults.heroSecondaryLabelEn),
    heroSecondaryHref: txt(d, 'heroSecondaryHref', homePageDefaults.heroSecondaryHref),
    heroSpotlightLabelZh: txt(d, 'heroSpotlightLabelZh', homePageDefaults.heroSpotlightLabelZh),
    heroSpotlightLabelEn: txt(d, 'heroSpotlightLabelEn', homePageDefaults.heroSpotlightLabelEn),
    heroSpotlightTextZh: txt(d, 'heroSpotlightTextZh', homePageDefaults.heroSpotlightTextZh),
    heroSpotlightTextEn: txt(d, 'heroSpotlightTextEn', homePageDefaults.heroSpotlightTextEn),
    heroSpotlightHref: txt(d, 'heroSpotlightHref', homePageDefaults.heroSpotlightHref),
    applicationsTitleZh: txt(d, 'applicationsTitleZh', homePageDefaults.applicationsTitleZh),
    applicationsTitleEn: txt(d, 'applicationsTitleEn', homePageDefaults.applicationsTitleEn),
    applicationsBrowseHeadingZh: txt(d, 'applicationsBrowseHeadingZh', homePageDefaults.applicationsBrowseHeadingZh),
    applicationsBrowseHeadingEn: txt(d, 'applicationsBrowseHeadingEn', homePageDefaults.applicationsBrowseHeadingEn),
    applicationsEmptyZh: txt(d, 'applicationsEmptyZh', homePageDefaults.applicationsEmptyZh),
    applicationsEmptyEn: txt(d, 'applicationsEmptyEn', homePageDefaults.applicationsEmptyEn),
    capabilitiesTitleZh: txt(d, 'capabilitiesTitleZh', homePageDefaults.capabilitiesTitleZh),
    capabilitiesTitleEn: txt(d, 'capabilitiesTitleEn', homePageDefaults.capabilitiesTitleEn),
    capabilitiesIntroZh: txt(d, 'capabilitiesIntroZh', homePageDefaults.capabilitiesIntroZh),
    capabilitiesIntroEn: txt(d, 'capabilitiesIntroEn', homePageDefaults.capabilitiesIntroEn),
    milestones,
    strengths,
    productsTitleZh: txt(d, 'productsTitleZh', homePageDefaults.productsTitleZh),
    productsTitleEn: txt(d, 'productsTitleEn', homePageDefaults.productsTitleEn),
    productsLinkZh: txt(d, 'productsLinkZh', homePageDefaults.productsLinkZh),
    productsLinkEn: txt(d, 'productsLinkEn', homePageDefaults.productsLinkEn),
    casesTitleZh: txt(d, 'casesTitleZh', homePageDefaults.casesTitleZh),
    casesTitleEn: txt(d, 'casesTitleEn', homePageDefaults.casesTitleEn),
    casesLinkZh: txt(d, 'casesLinkZh', homePageDefaults.casesLinkZh),
    casesLinkEn: txt(d, 'casesLinkEn', homePageDefaults.casesLinkEn),
    featuredCaseSlugs: featuredCases,
    aboutTitleZh: txt(d, 'aboutTitleZh', homePageDefaults.aboutTitleZh),
    aboutTitleEn: txt(d, 'aboutTitleEn', homePageDefaults.aboutTitleEn),
    aboutImage: image(d, 'aboutImage', 'aboutImagePath', homePageDefaults.aboutImage),
    aboutImageAltZh: txt(d, 'aboutImageAltZh', homePageDefaults.aboutImageAltZh),
    aboutImageAltEn: txt(d, 'aboutImageAltEn', homePageDefaults.aboutImageAltEn),
    aboutCopyZh: txt(d, 'aboutCopyZh', homePageDefaults.aboutCopyZh),
    aboutCopyEn: txt(d, 'aboutCopyEn', homePageDefaults.aboutCopyEn),
    credentials,
    credentialsLinkZh: txt(d, 'credentialsLinkZh', homePageDefaults.credentialsLinkZh),
    credentialsLinkEn: txt(d, 'credentialsLinkEn', homePageDefaults.credentialsLinkEn),
    companyLinkZh: txt(d, 'companyLinkZh', homePageDefaults.companyLinkZh),
    companyLinkEn: txt(d, 'companyLinkEn', homePageDefaults.companyLinkEn),
    qrImage: image(d, 'qrImage', 'qrImagePath', homePageDefaults.qrImage),
    qrTitleZh: txt(d, 'qrTitleZh', homePageDefaults.qrTitleZh),
    qrTitleEn: txt(d, 'qrTitleEn', homePageDefaults.qrTitleEn),
    qrNoteZh: txt(d, 'qrNoteZh', homePageDefaults.qrNoteZh),
    qrNoteEn: txt(d, 'qrNoteEn', homePageDefaults.qrNoteEn),
    contactTitleZh: txt(d, 'contactTitleZh', homePageDefaults.contactTitleZh),
    contactTitleEn: txt(d, 'contactTitleEn', homePageDefaults.contactTitleEn),
    contactDescriptionZh: txt(d, 'contactDescriptionZh', homePageDefaults.contactDescriptionZh),
    contactDescriptionEn: txt(d, 'contactDescriptionEn', homePageDefaults.contactDescriptionEn),
    contactButtonZh: txt(d, 'contactButtonZh', homePageDefaults.contactButtonZh),
    contactButtonEn: txt(d, 'contactButtonEn', homePageDefaults.contactButtonEn),
    contactHref: txt(d, 'contactHref', homePageDefaults.contactHref),
    internationalTitle: txt(d, 'internationalTitle', homePageDefaults.internationalTitle),
    internationalText: txt(d, 'internationalText', homePageDefaults.internationalText),
  }
}

export async function getHomePageContent(): Promise<HomePageContent> {
  'use cache'
  cacheLife({ stale: 30, revalidate: 30, expire: 300 })
  cacheTag('site-pages')
  return mapHome(await readGlobal('home-page'))
}

function paragraphRows(value: unknown): string[] | null {
  const list = rows(value)
  if (!list) return null
  return list.map(row => txt(row, 'text')).filter(text => text.length > 0)
}

function textSections(value: unknown): LegalSection[] | null {
  const list = rows(value)
  if (!list) return null
  return list.map(row => ({
    heading: txt(row, 'heading'),
    paragraphs: txt(row, 'text').split(/\n\s*\n/).map(part => part.trim()).filter(Boolean),
  }))
}

function mapAbout(doc: Row | null): AboutPageContent {
  const d = doc ?? {}
  const capabilities = rows(d.capabilities)?.map(row => ({
    titleZh: txt(row, 'titleZh'),
    titleEn: txt(row, 'titleEn'),
    text: txt(row, 'text'),
    href: txt(row, 'href'),
    linkZh: txt(row, 'linkZh'),
    linkEn: txt(row, 'linkEn'),
  })) ?? aboutPageDefaults.capabilities
  const culture = rows(d.culture)?.map(row => ({
    title: txt(row, 'title'),
    text: txt(row, 'text'),
  })) ?? aboutPageDefaults.culture
  const history = rows(d.history)?.map(row => ({
    period: txt(row, 'period'),
    text: txt(row, 'text'),
  })) ?? aboutPageDefaults.history
  const partners = rows(d.partners)?.map(row => ({
    nameZh: txt(row, 'nameZh'),
    nameEn: txt(row, 'nameEn'),
    text: txt(row, 'text'),
  })) ?? aboutPageDefaults.partners
  const honors = rows(d.honors)?.map(row => ({
    title: txt(row, 'title'),
    image: rowImage(row, 'image', 'imagePath'),
  })).filter(item => item.title.length > 0) ?? aboutPageDefaults.honors
  return {
    ...aboutPageDefaults,
    profileImage: image(d, 'profileImage', 'profileImagePath', aboutPageDefaults.profileImage),
    profileImageAltZh: txt(d, 'profileImageAltZh', aboutPageDefaults.profileImageAltZh),
    profileImageAltEn: txt(d, 'profileImageAltEn', aboutPageDefaults.profileImageAltEn),
    profileHeadingZh: txt(d, 'profileHeadingZh', aboutPageDefaults.profileHeadingZh),
    profileHeadingEn: txt(d, 'profileHeadingEn', aboutPageDefaults.profileHeadingEn),
    profileZh: paragraphRows(d.profileZh) ?? aboutPageDefaults.profileZh,
    profileEn: paragraphRows(d.profileEn) ?? aboutPageDefaults.profileEn,
    coreTitleZh: txt(d, 'coreTitleZh', aboutPageDefaults.coreTitleZh),
    coreTitleEn: txt(d, 'coreTitleEn', aboutPageDefaults.coreTitleEn),
    coreDescriptionZh: txt(d, 'coreDescriptionZh', aboutPageDefaults.coreDescriptionZh),
    coreDescriptionEn: txt(d, 'coreDescriptionEn', aboutPageDefaults.coreDescriptionEn),
    capabilities,
    cultureTitleZh: txt(d, 'cultureTitleZh', aboutPageDefaults.cultureTitleZh),
    cultureTitleEn: txt(d, 'cultureTitleEn', aboutPageDefaults.cultureTitleEn),
    cultureDescriptionZh: txt(d, 'cultureDescriptionZh', aboutPageDefaults.cultureDescriptionZh),
    cultureDescriptionEn: txt(d, 'cultureDescriptionEn', aboutPageDefaults.cultureDescriptionEn),
    culture,
    historyTitleZh: txt(d, 'historyTitleZh', aboutPageDefaults.historyTitleZh),
    historyTitleEn: txt(d, 'historyTitleEn', aboutPageDefaults.historyTitleEn),
    historyDescriptionZh: txt(d, 'historyDescriptionZh', aboutPageDefaults.historyDescriptionZh),
    historyDescriptionEn: txt(d, 'historyDescriptionEn', aboutPageDefaults.historyDescriptionEn),
    history,
    partnersTitleZh: txt(d, 'partnersTitleZh', aboutPageDefaults.partnersTitleZh),
    partnersTitleEn: txt(d, 'partnersTitleEn', aboutPageDefaults.partnersTitleEn),
    partnersDescriptionZh: txt(d, 'partnersDescriptionZh', aboutPageDefaults.partnersDescriptionZh),
    partnersDescriptionEn: txt(d, 'partnersDescriptionEn', aboutPageDefaults.partnersDescriptionEn),
    partners,
    honorsTitleZh: txt(d, 'honorsTitleZh', aboutPageDefaults.honorsTitleZh),
    honorsTitleEn: txt(d, 'honorsTitleEn', aboutPageDefaults.honorsTitleEn),
    honorsDescriptionZh: txt(d, 'honorsDescriptionZh', aboutPageDefaults.honorsDescriptionZh),
    honorsDescriptionEn: txt(d, 'honorsDescriptionEn', aboutPageDefaults.honorsDescriptionEn),
    honorsSourceNoteZh: txt(d, 'honorsSourceNoteZh', aboutPageDefaults.honorsSourceNoteZh),
    honorsSourceNoteEn: txt(d, 'honorsSourceNoteEn', aboutPageDefaults.honorsSourceNoteEn),
    honors,
    qualificationPartnersTitleZh: txt(d, 'qualificationPartnersTitleZh', aboutPageDefaults.qualificationPartnersTitleZh),
    qualificationPartnersTitleEn: txt(d, 'qualificationPartnersTitleEn', aboutPageDefaults.qualificationPartnersTitleEn),
    qualificationPartnersDescriptionZh: txt(d, 'qualificationPartnersDescriptionZh', aboutPageDefaults.qualificationPartnersDescriptionZh),
    qualificationPartnersDescriptionEn: txt(d, 'qualificationPartnersDescriptionEn', aboutPageDefaults.qualificationPartnersDescriptionEn),
    locationTitleZh: txt(d, 'locationTitleZh', aboutPageDefaults.locationTitleZh),
    locationTitleEn: txt(d, 'locationTitleEn', aboutPageDefaults.locationTitleEn),
    locationNoteZh: txt(d, 'locationNoteZh', aboutPageDefaults.locationNoteZh),
    locationNoteEn: txt(d, 'locationNoteEn', aboutPageDefaults.locationNoteEn),
    serviceNetworkZh: txt(d, 'serviceNetworkZh', aboutPageDefaults.serviceNetworkZh),
    serviceNetworkEn: txt(d, 'serviceNetworkEn', aboutPageDefaults.serviceNetworkEn),
    serviceNetworkNoteZh: txt(d, 'serviceNetworkNoteZh', aboutPageDefaults.serviceNetworkNoteZh),
    serviceNetworkNoteEn: txt(d, 'serviceNetworkNoteEn', aboutPageDefaults.serviceNetworkNoteEn),
  }
}

export async function getAboutPageContent(): Promise<AboutPageContent> {
  'use cache'
  cacheLife({ stale: 30, revalidate: 30, expire: 300 })
  cacheTag('site-pages')
  return mapAbout(await readGlobal('about-page'))
}

function mapResearch(doc: Row | null): ResearchPageContent {
  const d = doc ?? {}
  const directions = rows(d.directions)?.map(row => {
    const icon = txt(row, 'icon')
    return {
      icon: (icon === 'flask' || icon === 'workflow' || icon === 'map-pin' ? icon : 'workflow') as 'flask' | 'workflow' | 'map-pin',
      badge: txt(row, 'badge'),
      title: txt(row, 'title'),
      text: txt(row, 'text'),
      href: txt(row, 'href'),
    }
  }) ?? researchPageDefaults.directions
  const process = rows(d.process)?.map(row => ({
    title: txt(row, 'title'),
    text: txt(row, 'text'),
  })) ?? researchPageDefaults.process
  return {
    ...researchPageDefaults,
    directionsTitleZh: txt(d, 'directionsTitleZh', researchPageDefaults.directionsTitleZh),
    directionsTitleEn: txt(d, 'directionsTitleEn', researchPageDefaults.directionsTitleEn),
    directionsDescriptionZh: txt(d, 'directionsDescriptionZh', researchPageDefaults.directionsDescriptionZh),
    directionsDescriptionEn: txt(d, 'directionsDescriptionEn', researchPageDefaults.directionsDescriptionEn),
    directions,
    focusTitleZh: txt(d, 'focusTitleZh', researchPageDefaults.focusTitleZh),
    focusTitleEn: txt(d, 'focusTitleEn', researchPageDefaults.focusTitleEn),
    focusTextZh: txt(d, 'focusTextZh', researchPageDefaults.focusTextZh),
    focusTextEn: txt(d, 'focusTextEn', researchPageDefaults.focusTextEn),
    focusImage: image(d, 'focusImage', 'focusImagePath', researchPageDefaults.focusImage),
    focusImageAltZh: txt(d, 'focusImageAltZh', researchPageDefaults.focusImageAltZh),
    focusImageAltEn: txt(d, 'focusImageAltEn', researchPageDefaults.focusImageAltEn),
    focusLinkZh: txt(d, 'focusLinkZh', researchPageDefaults.focusLinkZh),
    focusLinkEn: txt(d, 'focusLinkEn', researchPageDefaults.focusLinkEn),
    processTitleZh: txt(d, 'processTitleZh', researchPageDefaults.processTitleZh),
    processTitleEn: txt(d, 'processTitleEn', researchPageDefaults.processTitleEn),
    processDescriptionZh: txt(d, 'processDescriptionZh', researchPageDefaults.processDescriptionZh),
    processDescriptionEn: txt(d, 'processDescriptionEn', researchPageDefaults.processDescriptionEn),
    process,
    contactTitleZh: txt(d, 'contactTitleZh', researchPageDefaults.contactTitleZh),
    contactTitleEn: txt(d, 'contactTitleEn', researchPageDefaults.contactTitleEn),
    contactDescriptionZh: txt(d, 'contactDescriptionZh', researchPageDefaults.contactDescriptionZh),
    contactDescriptionEn: txt(d, 'contactDescriptionEn', researchPageDefaults.contactDescriptionEn),
  }
}

export async function getResearchPageContent(): Promise<ResearchPageContent> {
  'use cache'
  cacheLife({ stale: 30, revalidate: 30, expire: 300 })
  cacheTag('site-pages')
  return mapResearch(await readGlobal('research-page'))
}

function mapSupport(doc: Row | null): SupportPageContent {
  const d = doc ?? {}
  const cards = rows(d.cards)?.map(row => ({
    title: txt(row, 'title'),
    text: txt(row, 'text'),
    href: txt(row, 'href'),
    link: txt(row, 'link'),
  })) ?? supportPageDefaults.cards
  return {
    ...supportPageDefaults,
    networkTitleZh: txt(d, 'networkTitleZh', supportPageDefaults.networkTitleZh),
    networkTitleEn: txt(d, 'networkTitleEn', supportPageDefaults.networkTitleEn),
    networkDescriptionZh: txt(d, 'networkDescriptionZh', supportPageDefaults.networkDescriptionZh),
    networkDescriptionEn: txt(d, 'networkDescriptionEn', supportPageDefaults.networkDescriptionEn),
    cards,
    flowImage: image(d, 'flowImage', 'flowImagePath', supportPageDefaults.flowImage),
    flowImageAltZh: txt(d, 'flowImageAltZh', supportPageDefaults.flowImageAltZh),
    flowImageAltEn: txt(d, 'flowImageAltEn', supportPageDefaults.flowImageAltEn),
    documentsTitleZh: txt(d, 'documentsTitleZh', supportPageDefaults.documentsTitleZh),
    documentsTitleEn: txt(d, 'documentsTitleEn', supportPageDefaults.documentsTitleEn),
    documentsDescriptionZh: txt(d, 'documentsDescriptionZh', supportPageDefaults.documentsDescriptionZh),
    documentsDescriptionEn: txt(d, 'documentsDescriptionEn', supportPageDefaults.documentsDescriptionEn),
  }
}

export async function getSupportPageContent(): Promise<SupportPageContent> {
  'use cache'
  cacheLife({ stale: 30, revalidate: 30, expire: 300 })
  cacheTag('site-pages')
  return mapSupport(await readGlobal('support-page'))
}

function mapLegal(doc: Row | null): LegalPageContent {
  const d = doc ?? {}
  const zero = legalPageDefaults
  return {
    terms: {
      zh: {
        title: txt(d, 'termsTitle', zero.terms.zh.title),
        intro: txt(d, 'termsIntro', zero.terms.zh.intro),
        effective: txt(d, 'termsEffective', zero.terms.zh.effective),
        sections: textSections(d.termsSections) ?? zero.terms.zh.sections,
      },
      en: {
        title: txt(d, 'termsTitleEn', zero.terms.en.title),
        intro: txt(d, 'termsIntroEn', zero.terms.en.intro),
        effective: txt(d, 'termsEffectiveEn', zero.terms.en.effective),
        sections: textSections(d.termsSectionsEn) ?? zero.terms.en.sections,
      },
    },
    privacy: {
      zh: textSections(d.privacySections) ?? zero.privacy.zh,
      en: textSections(d.privacySectionsEn) ?? zero.privacy.en,
    },
  }
}

export async function getLegalPageContent(): Promise<LegalPageContent> {
  'use cache'
  cacheLife({ stale: 30, revalidate: 30, expire: 300 })
  cacheTag('site-pages')
  return mapLegal(await readGlobal('legal-pages'))
}
