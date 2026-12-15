/** Bust browser/Next image caches when a CMS upload is replaced at the same path. */
export function mediaURL(media: unknown): string | undefined {
  if (!media || typeof media !== 'object' || !('url' in media) || typeof media.url !== 'string' || !media.url) return undefined
  if (!('updatedAt' in media) || typeof media.updatedAt !== 'string') return media.url
  const version = Date.parse(media.updatedAt)
  if (!Number.isFinite(version)) return media.url
  try {
    const url = new URL(media.url, 'http://local.invalid')
    url.searchParams.set('v', String(version))
    return media.url.startsWith('/') ? `${url.pathname}${url.search}${url.hash}` : url.toString()
  } catch { return media.url }
}
