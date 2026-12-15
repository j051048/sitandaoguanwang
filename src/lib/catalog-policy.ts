// A pending first draft must not replace the built-in carousel.
export function highlightsConfigured(publishedCount: number, pastPublications: number) {
  return publishedCount > 0 || pastPublications > 0
}

export type ContentStatus = 'static' | 'live' | 'unavailable'

/** Seeds are a deliberate static-site mode, never an outage recovery source. */
export async function loadPublishedData<T>(options: {
  configured: boolean
  usable: () => Promise<boolean>
  load: () => Promise<T>
  seeds: () => T
  empty: () => T
  onFailure: () => void
}): Promise<T & { status: ContentStatus }> {
  if (!options.configured) return { ...options.seeds(), status: 'static' }
  try {
    if (await options.usable()) return { ...await options.load(), status: 'live' }
  } catch (error) {
    console.error('[catalog] CMS load failed:', error)
    options.onFailure()
  }
  return { ...options.empty(), status: 'unavailable' }
}
