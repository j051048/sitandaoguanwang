/** Only share an in-flight probe. A failed result must never become permanent. */
export function createDatabaseProbe(probe: (url: string) => Promise<boolean>, now = Date.now, retryMs = 30_000) {
  let retryAfter = 0
  let active: Promise<boolean> | undefined
  let activeURL: string | undefined
  return {
    markUnavailable() { retryAfter = now() + retryMs },
    async usable(url?: string) {
      if (!url) return false
      if (activeURL !== url) { activeURL = url; retryAfter = 0; active = undefined }
      if (now() < retryAfter) return false
      if (!active) {
        active = Promise.resolve().then(() => probe(url)).catch(() => false).then(reachable => {
          retryAfter = reachable ? 0 : now() + retryMs
          return reachable
        }).finally(() => { active = undefined })
      }
      return active
    },
  }
}
