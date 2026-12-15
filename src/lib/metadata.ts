import type { Metadata } from 'next'
import { siteURL } from './constants'
import type { Locale } from './i18n'

const DEFAULT_OG_IMAGE = '/spaq/brand/og-default.jpg'

export function pageMetadata(title: string, description: string, path: string, image = DEFAULT_OG_IMAGE, locale: Locale = 'zh', languages?: { zh: string; en: string }): Metadata {
  const brand = locale === 'en' ? 'Standards' : '斯坦道'
  const ogTitle = `${title} | ${brand}`
  const imageUrl = image.startsWith('http') ? image : `${siteURL()}${image}`
  const isDefaultImage = image === DEFAULT_OG_IMAGE
  return {
    // 英文页用绝对标题，避免套用中文站点的标题模板
    title: locale === 'en' ? { absolute: `${title} | ${brand}` } : title,
    description,
    alternates: {
      canonical: path,
      // 中英页面互相声明语言版本，便于搜索引擎区分而不是判为重复内容
      ...(languages ? { languages: { 'zh-CN': languages.zh, en: languages.en, 'x-default': languages.zh } } : {}),
    },
    openGraph: {
      title: ogTitle,
      description,
      url: `${siteURL()}${path}`,
      siteName: brand,
      locale: locale === 'en' ? 'en_US' : 'zh_CN',
      type: 'website',
      images: [{
        url: imageUrl,
        alt: ogTitle,
        ...(isDefaultImage ? { width: 1200, height: 630 } : {}),
      }],
    },
    twitter: {
      card: 'summary_large_image',
      title: ogTitle,
      description,
      images: [imageUrl],
    },
  }
}
