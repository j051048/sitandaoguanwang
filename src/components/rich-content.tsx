import { withImageDimensions } from '@/lib/rich-content-image'

/**
 * Render the trusted, pre-built HTML captured from the official public site.
 * The catalogue is static (no arbitrary user input), so the markup is rendered
 * as-is apart from script tags and intrinsic image dimensions.
 */
export function RichContent({ html, className, lang = 'zh-CN' }: { html?: string | null; className?: string; lang?: string }) {
  if (!html || !html.trim()) return null
  const safe = withImageDimensions(html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ''))
  return <div lang={lang} className={`sd-rich${className ? ` ${className}` : ''}`} dangerouslySetInnerHTML={{ __html: safe }} />
}

/** Image sources that are already part of a content body. */
export function contentImageSources(html?: string | null) {
  const sources = new Set<string>()
  if (!html) return sources
  for (const match of html.matchAll(/<img\b[^>]*\bsrc=["']([^"']+)["']/gi)) {
    if (match[1]) sources.add(match[1])
  }
  return sources
}

/** Drop gallery images already embedded in the body so they are not shown twice. */
export function uniqueGalleryImages<T extends { src: string; label?: string }>(images: T[] | null | undefined, html?: string | null) {
  const present = contentImageSources(html)
  const seen = new Set<string>()
  return (images || []).filter(image => {
    if (!image?.src || present.has(image.src) || seen.has(image.src)) return false
    seen.add(image.src)
    return true
  })
}
