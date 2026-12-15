import type { Metadata } from 'next'
import { siteURL } from '@/lib/constants'
import { spaqMeta } from '@/lib/spaq-site'

type SpaqMetadataInput = {
  title: string
  description?: string
  path: string
  image?: string
  absoluteTitle?: boolean
  noIndex?: boolean
}

export function spaqMetadata({
  title,
  description = spaqMeta.description,
  path,
  image = spaqMeta.defaultImage,
  absoluteTitle = false,
  noIndex = false,
}: SpaqMetadataInput): Metadata {
  const shareTitle = absoluteTitle ? title : `${title} | 斯坦道`
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: 'website',
      locale: 'zh_CN',
      url: path,
      siteName: '斯坦道',
      title: shareTitle,
      description,
      images: [{ url: image }],
    },
    twitter: {
      card: 'summary_large_image',
      title: shareTitle,
      description,
      images: [image],
    },
    ...(noIndex ? { robots: { index: false, follow: false } } : {}),
  }
}

export function spaqAbsoluteURL(path: string): string {
  return new URL(path, siteURL()).toString()
}
