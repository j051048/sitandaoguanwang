import { mediaURL } from './media-url'

const imageExtension = /\.(?:jpe?g|png|webp|gif|avif)$/i
const imageMimeType = /^image\/(?:jpeg|png|webp|gif|avif)$/i
const importedImageRoots = ['/images/', '/spaq/'] as const
const importedPathError = '请填写 /images/ 或 /spaq/ 下的图片路径（jpg、jpeg、png、webp、gif 或 avif），不要填写外部链接、查询参数或相对路径。'

function isImportedImagePath(value: unknown): value is string {
  if (typeof value !== 'string' || !imageExtension.test(value)) return false
  const root = importedImageRoots.find(prefix => value.startsWith(prefix))
  if (!root) return false
  if (/[\\%?#\s\u0000-\u001f\u007f]/.test(value)) return false
  return value.slice(root.length).split('/').every(segment => segment && segment !== '.' && segment !== '..')
}

/** Empty is allowed because imported images are optional; uploaded images take precedence. */
export function validateImportedImagePath(value: unknown): true | string {
  return value === undefined || value === null || value === '' || isImportedImagePath(value) || importedPathError
}

export function hasProductCover(image: unknown, imagePath: unknown): boolean {
  return Boolean(image) || isImportedImagePath(imagePath)
}

function uploadedImageURL(media: unknown, siteOrigin?: string): string | undefined {
  const source = mediaURL(media)
  if (!source || /[\\\u0000-\u0020\u007f]/.test(source)) return undefined
  const mimeType = media && typeof media === 'object' && 'mimeType' in media ? media.mimeType : undefined
  if (typeof mimeType === 'string' && !imageMimeType.test(mimeType)) return undefined
  try {
    const url = new URL(source, 'http://local.invalid')
    if (!imageExtension.test(url.pathname) && typeof mimeType !== 'string') return undefined
    const localUpload = url.pathname.startsWith('/api/media/file/')
    if (source.startsWith('/')) return !source.startsWith('//') && localUpload ? source : undefined
    if (url.username || url.password || !['http:', 'https:'].includes(url.protocol)) return undefined
    // Payload returns absolute upload URLs; use the same-site route with its cache version intact.
    if (siteOrigin && url.origin === new URL(siteOrigin).origin && localUpload) return `${url.pathname}${url.search}${url.hash}`
    if (url.protocol === 'https:' && !url.port && /^[a-z0-9-]+\.public\.blob\.vercel-storage\.com$/i.test(url.hostname)) return source
  } catch { /* Invalid historical data must not break public page rendering. */ }
  return undefined
}

/** Use the smaller upload only when it preserves the product outline and version. */
export function cardImageURL(image: unknown, origin: string) {
  const media = image as { updatedAt?: string; width?: number; height?: number; filesize?: number;
    sizes?: {card?: {width?: number; height?: number; filesize?: number; url?: string}} } | null
  const card = media?.sizes?.card
  if (!media?.width || !media.height || !card?.width || !card.height ||
      !card.filesize || !media.filesize || card.filesize >= media.filesize ||
      !media.updatedAt || !Number.isFinite(Date.parse(media.updatedAt)) ||
      !uploadedImageURL(image, origin) ||
      Math.abs(card.width * media.height / (card.height * media.width) - 1) > 0.01) return
  return uploadedImageURL({ ...card, updatedAt: media.updatedAt }, origin)
}

export function safeImageOf(doc: { image?: unknown; imagePath?: string | null }, siteOrigin?: string, fallback = '/images/hero.webp'): string {
  return uploadedImageURL(doc.image, siteOrigin) || (isImportedImagePath(doc.imagePath) ? doc.imagePath : fallback)
}

export function safeProductImageOf(doc: { slug: string; image?: unknown; imagePath?: string | null }, siteOrigin?: string): string {
  const uploaded = uploadedImageURL(doc.image, siteOrigin)
  if (uploaded) return uploaded
  const path = doc.imagePath
  // Upgrade legacy archived paths to the verified official equipment photos.
  if (doc.slug === 'efd-f' && path === '/images/efd-f.webp') return '/images/product-photos/efd-f.webp'
  if (doc.slug === 'efd-f-pro' && path === '/images/efd-f-pro.webp') return '/images/product-photos/efd-f-pro.webp'
  return isImportedImagePath(path) ? path : ''
}
