import imageDimensions from './rich-image-dimensions.json'

const dimensions = imageDimensions as Record<string, number[]>

/**
 * Rich-text images come from the imported catalogue without intrinsic
 * dimensions. Adding them at render time reserves the aspect ratio for images
 * already stored in the CMS as well as newly imported content.
 */
export function withImageDimensions(html: string) {
  return html.replace(/<img\b[^>]*>/gi, tag => {
    if (/\swidth\s*=/i.test(tag) && /\sheight\s*=/i.test(tag)) return tag
    const src = tag.match(/\ssrc\s*=\s*["']([^"']+)["']/i)?.[1]
    if (!src) return tag
    let pathname: string
    try {
      pathname = new URL(src, 'http://website.local').pathname
    } catch {
      return tag
    }
    const size = dimensions[pathname]
    if (!size || size.length < 2) return tag
    const attributes: string[] = []
    if (!/\swidth\s*=/i.test(tag)) attributes.push(`width="${size[0]}"`)
    if (!/\sheight\s*=/i.test(tag)) attributes.push(`height="${size[1]}"`)
    return attributes.length ? tag.replace(/^<img\b/i, `<img ${attributes.join(' ')}`) : tag
  })
}
