/**
 * Collections that share the same publication contract: review, evidence,
 * optional product cover, and `publishAt` scheduling.
 *
 * Keep this list as the single source of truth for the cron job, the admin
 * scheduling description, and publication tests. Adding a collection here
 * means it must also expose `reviewStatus`, `evidence`, and `publishAt`.
 */
export const PUBLISH_COLLECTIONS = [
  'articles',
  'products',
  'solutions',
  'cases',
  'resources',
  'home-highlights',
] as const

export type PublishCollection = (typeof PUBLISH_COLLECTIONS)[number]
