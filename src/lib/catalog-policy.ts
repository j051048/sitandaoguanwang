// A pending first draft must not replace the built-in carousel.
export function highlightsConfigured(publishedCount: number, pastPublications: number) {
  return publishedCount > 0 || pastPublications > 0
}

export type ContentStatus = 'static' | 'live' | 'unavailable'

/**
 * Seeds remain a deliberate static-site mode by default. Public pages can opt
 * into `fallback` so a CMS outage serves the published snapshot instead of an
 * empty catalogue; health-critical callers keep the fail-closed default.
 */
export async function loadPublishedData<T>(options: {
  configured: boolean
  usable: () => Promise<boolean>
  load: () => Promise<T>
  seeds: () => T
  empty: () => T
  onFailure: () => void
  fallback?: boolean
}): Promise<T & { status: ContentStatus }> {
  if (!options.configured) return { ...options.seeds(), status: 'static' }
  try {
    if (await options.usable()) return { ...await options.load(), status: 'live' }
  } catch (error) {
    console.error('[catalog] CMS load failed:', error)
    options.onFailure()
  }
  if (options.fallback) return { ...options.seeds(), status: 'static' }
  return { ...options.empty(), status: 'unavailable' }
}
