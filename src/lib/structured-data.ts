import type { Article, Case, Product, SiteSetting, Solution } from '@/payload-types'
import { company } from './constants'
import { safeProductImageOf } from './content-image'
import { isSoftwareProduct } from './product-kind'

type JsonLd = Record<string, unknown>

const organizationId = (siteUrl: string) => `${siteUrl}/#organization`

export function organizationJsonLd(siteUrl: string, settings?: Partial<SiteSetting> | null): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': organizationId(siteUrl),
    name: settings?.companyName || company.name,
    alternateName: company.short,
    url: siteUrl,
    logo: `${siteUrl}/icon.png`,
    telephone: settings?.phone || company.phone,
    email: settings?.email || company.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: settings?.address || company.address,
      addressLocality: '厦门市',
      addressRegion: '福建省',
      addressCountry: 'CN',
    },
    contactPoint: [{
      '@type': 'ContactPoint',
      telephone: settings?.phone || company.phone,
      email: settings?.email || company.email,
      contactType: 'sales',
      availableLanguage: ['zh-CN', 'en'],
    }],
  }
}

export function websiteJsonLd(siteUrl: string): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${siteUrl}/#website`,
    url: siteUrl,
    name: '斯坦道',
    alternateName: 'Standards',
    inLanguage: ['zh-CN', 'en'],
    publisher: { '@id': organizationId(siteUrl) },
  }
}

export function productJsonLd(product: Product, siteUrl: string, path: string): JsonLd {
  const image = safeProductImageOf(product, siteUrl)
  const parameters = (product.parameters || [])
    .filter(item => item.label && item.value)
    .map(item => ({ '@type': 'PropertyValue', name: item.label, value: item.value }))
  const software = isSoftwareProduct(product)
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.title,
    ...(software ? {} : { model: product.model, sku: product.model }),
    description: product.description,
    category: product.category,
    ...(image ? { image: [new URL(image, siteUrl).href] } : {}),
    url: `${siteUrl}${path}`,
    brand: { '@type': 'Brand', name: '斯坦道' },
    manufacturer: { '@id': organizationId(siteUrl) },
    ...(parameters.length ? { additionalProperty: parameters } : {}),
  }
}

export function articleJsonLd(doc: Article | Case, siteUrl: string, path: string, section: string): JsonLd {
  const image = doc.image && typeof doc.image === 'object' && doc.image.url ? doc.image.url : doc.imagePath || '/spaq/brand/og-default.jpg'
  const published = 'publishedDate' in doc && doc.publishedDate ? doc.publishedDate : doc.createdAt
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: doc.title,
    description: doc.description,
    image: [`${siteUrl}${image}`],
    url: `${siteUrl}${path}`,
    mainEntityOfPage: `${siteUrl}${path}`,
    datePublished: published,
    dateModified: doc.updatedAt,
    articleSection: section,
    inLanguage: 'zh-CN',
    author: { '@id': organizationId(siteUrl) },
    publisher: { '@id': organizationId(siteUrl) },
  }
}

export function solutionJsonLd(solution: Pick<Solution, 'title' | 'description'>, siteUrl: string, path: string): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: solution.title,
    description: solution.description,
    url: `${siteUrl}${path}`,
    serviceType: '海洋生态监测与食品安全检测解决方案',
    provider: { '@id': organizationId(siteUrl) },
    areaServed: { '@type': 'Country', name: '中国' },
  }
}


export function serviceJsonLd(input: { name: string; description: string; url: string; siteUrl: string }): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: input.name,
    description: input.description,
    url: input.url,
    serviceType: '海洋生态监测与食品安全检测解决方案',
    areaServed: { '@type': 'Country', name: 'China' },
    provider: {
      '@type': 'Organization',
      name: '厦门斯坦道科学仪器股份有限公司',
      url: input.siteUrl,
    },
  }
}

export function faqJsonLd(items: Array<{ question: string; answer: string }>): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map(({ question, answer }) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: { '@type': 'Answer', text: answer },
    })),
  }
}
