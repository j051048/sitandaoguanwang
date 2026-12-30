import { withImageDimensions } from '@/lib/rich-content-image'

/**
 * Some legacy product entries bundle their old page as full-page screenshots
 * next to a structured `.spaq-doc`. Keep those plates available, but tuck
 * them into a collapsed archive so the structured content leads the page.
 */
function foldDocumentPlates(html: string, lang: string) {
  if (!/class=["']spaq-doc["']/.test(html)) return html
  const plates: string[] = []
  const body = html.replace(/<p>\s*(<img\b[^>]*\bclass=["']spaq-richtext-img["'][^>]*>)\s*<\/p>/gi, (match, image: string) => {
    const width = Number(image.match(/\bwidth=["']?(\d+)/i)?.[1] || 0)
    const height = Number(image.match(/\bheight=["']?(\d+)/i)?.[1] || 0)
    if (width < 1400 || height < 900) return match
    plates.push(image)
    return ''
  })
  if (!plates.length) return html
  const english = lang.toLowerCase().startsWith('en')
  const title = english ? 'Original reference plates' : '原始资料图版'
  const hint = english ? 'Certificates and legacy specification tables · select to expand' : '证书与历史参数表 · 点击展开查看'
  const archive = `<details class="sd-archive"><summary><span>${title}</span><small>${hint}</small></summary><div class="sd-archive__body">${plates.map(image => `<figure>${image}</figure>`).join('')}</div></details>`
  return `${body}${archive}`
}

/**
 * Render the trusted, pre-built HTML captured from the official public site.
 * The catalogue is static (no arbitrary user input), so the markup is rendered
 * as-is apart from script tags and intrinsic image dimensions.
 */
export function RichContent({ html, className, lang = 'zh-CN' }: { html?: string | null; className?: string; lang?: string }) {
  if (!html || !html.trim()) return null
  const safe = foldDocumentPlates(withImageDimensions(html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')), lang)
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
