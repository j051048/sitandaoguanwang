import type { Client } from 'pg'
import newsData from '../src/data/spaq/news.json'
import casesData from '../src/data/spaq/cases.json'
import homeData from '../src/data/spaq/home.json'
import materialsData from '../src/data/spaq/materials.json'
import productsData from '../src/data/spaq/products.json'
import solutionsData from '../src/data/spaq/solutions.json'

export const TARGET_COMPANY_NAME = '厦门斯坦道科学仪器股份有限公司'
export const LEGACY_COMPANY_NAME = '厦门中合众科技有限公司'
export const CONTENT_MIGRATION_NAME = '20261215_110942_standards_cms_content'

const TARGET_RESOURCE_SLUGS = (materialsData as unknown as { documents: { slug: string }[] }).documents.map(doc => doc.slug)
const TARGET_HIGHLIGHT_SLUGS = (homeData as unknown as { banners: unknown[] }).banners.map((_, index) => `home-banner-${index + 1}`)
const TARGET_HIGHLIGHT_COUNT = TARGET_HIGHLIGHT_SLUGS.length

export const TARGET_SLUGS: Record<'products' | 'solutions' | 'cases' | 'articles', string[]> = {
  products: (productsData as unknown as { id: string }[]).map(item => item.id),
  solutions: (solutionsData as unknown as { id: string }[]).map(item => item.id),
  cases: (casesData as unknown as { id: string }[]).map(item => item.id),
  articles: (newsData as unknown as { id: string }[]).map(item => item.id),
}

export const TARGET_HIGHLIGHT_SLUGS_LIST = TARGET_HIGHLIGHT_SLUGS

const SLUGGED_COLLECTIONS = [
  { collection: 'products', versions: '_products_v' },
  { collection: 'solutions', versions: '_solutions_v' },
  { collection: 'cases', versions: '_cases_v' },
  { collection: 'articles', versions: '_articles_v' },
] as const

// 仅在数据库没有本次迁移记录（例如本地 dev push 出来的库）时使用的兜底：
// 目标站内容 slug 为数字，新后台自动生成的 slug 为 UUID；旧站种子 slug 是普通英文短横线字符串。
const LEGACY_SLUG_CONDITION = `("slug" is null or ("slug" !~ '^[0-9]+$' and "slug" !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'))`

export type ContentState = {
  schemaReady: boolean
  legacy: Record<string, number>
  target: Record<string, number>
  stale: Record<string, number>
  legacyTotal: number
  staleTotal: number
  companyName: string | null
  needsSync: boolean
}

export type CleanupResult = Record<string, number>

async function tableNames(client: Client) {
  const result = await client.query<{ table_name: string }>(
    `select table_name from information_schema.tables where table_schema = current_schema()`,
  )
  return new Set(result.rows.map(row => row.table_name))
}

async function migrationCutoff(client: Client, tables: Set<string>): Promise<Date | null> {
  if (!tables.has('payload_migrations')) return null
  const result = await client.query<{ created_at: Date }>(
    `select "created_at" from "payload_migrations" where "name" = $1 order by "id" asc limit 1`,
    [CONTENT_MIGRATION_NAME],
  )
  return result.rows[0]?.created_at ?? null
}

export async function inspectContentState(client: Client): Promise<ContentState> {
  const tables = await tableNames(client)
  const legacy: Record<string, number> = {}
  const target: Record<string, number> = {}
  const stale: Record<string, number> = {}

  if (!SLUGGED_COLLECTIONS.every(item => tables.has(item.collection))) {
    return { schemaReady: false, legacy, target, stale, legacyTotal: 0, staleTotal: 0, companyName: null, needsSync: false }
  }

  const cutoff = await migrationCutoff(client, tables)

  for (const { collection, versions } of SLUGGED_COLLECTIONS) {
    if (cutoff) {
      const baseLegacy = await client.query<{ count: number }>(
        `select count(*)::int as count from "${collection}" where "created_at" < $1`,
        [cutoff],
      )
      legacy[collection] = baseLegacy.rows[0].count
      const baseTarget = await client.query<{ count: number }>(
        `select count(*)::int as count from "${collection}" where "created_at" >= $1`,
        [cutoff],
      )
      target[collection] = baseTarget.rows[0].count
      if (tables.has(versions)) {
        const versionLegacy = await client.query<{ count: number }>(
          `select count(*)::int as count from "${versions}" where "created_at" < $1
             or "parent_id" in (select "id" from "${collection}" where "created_at" < $1)`,
          [cutoff],
        )
        legacy[versions] = versionLegacy.rows[0].count
      }
    } else {
      const baseLegacy = await client.query<{ count: number }>(
        `select count(*)::int as count from "${collection}" where ${LEGACY_SLUG_CONDITION}`,
      )
      legacy[collection] = baseLegacy.rows[0].count
      const baseTarget = await client.query<{ count: number }>(
        `select count(*)::int as count from "${collection}" where not (${LEGACY_SLUG_CONDITION})`,
      )
      target[collection] = baseTarget.rows[0].count
      if (tables.has(versions)) {
        const versionLegacy = await client.query<{ count: number }>(
          `select count(*)::int as count from "${versions}" where "parent_id" in (
             select "id" from "${collection}" where ${LEGACY_SLUG_CONDITION}
           )`,
        )
        legacy[versions] = versionLegacy.rows[0].count
      }
    }
  }

  // 目标站下架内容 / 缺失的目标文档 / 多余的首页横幅都算内容漂移：
  // 即使没有任何旧站文档，已有部署也需要同步一次，否则升级后仍会展示已下架的板块。
  for (const { collection } of SLUGGED_COLLECTIONS) {
    const slugs = TARGET_SLUGS[collection]
    const staleExtra = await client.query<{ count: number }>(
      `select count(*)::int as count from "${collection}"
        where "slug" ~ '^[0-9]+$' and not ("slug" = any($1::text[]))`,
      [slugs],
    )
    const staleMissing = await client.query<{ count: number }>(
      `select count(*)::int as count from unnest($1::text[]) as expected(slug)
        where not exists (select 1 from "${collection}" doc where doc."slug" = expected.slug)`,
      [slugs],
    )
    stale[collection] = staleExtra.rows[0].count + staleMissing.rows[0].count
  }

  if (tables.has('home_highlights')) {
    const staleHighlightExtra = await client.query<{ count: number }>(
      `select count(*)::int as count from "home_highlights"
        where "slug" ~ '^home-banner-[0-9]+$' and not ("slug" = any($1::text[]))`,
      [TARGET_HIGHLIGHT_SLUGS],
    )
    const staleHighlightMissing = await client.query<{ count: number }>(
      `select count(*)::int as count from unnest($1::text[]) as expected(slug)
        where not exists (select 1 from "home_highlights" doc where doc."slug" = expected.slug)`,
      [TARGET_HIGHLIGHT_SLUGS],
    )
    stale.home_highlights = staleHighlightExtra.rows[0].count + staleHighlightMissing.rows[0].count
  }

  if (tables.has('home_highlights')) {
    if (cutoff) {
      const highlightsLegacy = await client.query<{ count: number }>(
        `select count(*)::int as count from "home_highlights" where "created_at" < $1`,
        [cutoff],
      )
      legacy.home_highlights = highlightsLegacy.rows[0].count
      const highlightsTarget = await client.query<{ count: number }>(
        `select count(*)::int as count from "home_highlights" where "created_at" >= $1`,
        [cutoff],
      )
      target.home_highlights = highlightsTarget.rows[0].count
    } else {
      const highlightsLegacy = await client.query<{ count: number }>(
        `select count(*)::int as count from "home_highlights" where "slug" is null`,
      )
      legacy.home_highlights = highlightsLegacy.rows[0].count
      const highlightsTarget = await client.query<{ count: number }>(
        `select count(*)::int as count from "home_highlights" where "slug" is not null`,
      )
      target.home_highlights = highlightsTarget.rows[0].count
    }
  }
  if (tables.has('_home_highlights_v')) {
    const highlightsVersionLegacy = cutoff
      ? await client.query<{ count: number }>(
        `select count(*)::int as count from "_home_highlights_v" where "created_at" < $1
           or "parent_id" in (select "id" from "home_highlights" where "created_at" < $1)`,
        [cutoff],
      )
      : await client.query<{ count: number }>(
        `select count(*)::int as count from "_home_highlights_v" where "parent_id" in (
           select "id" from "home_highlights" where "slug" is null
         )`,
      )
    legacy._home_highlights_v = highlightsVersionLegacy.rows[0].count
  }
  if (tables.has('resources')) {
    const resourcesReady = await client.query<{ count: number }>(
      `select count(*)::int as count from "resources" where "slug" = any($1::text[])`,
      [TARGET_RESOURCE_SLUGS],
    )
    const resourcesReadyCount = resourcesReady.rows[0].count
    if (cutoff) {
      const resourcesTarget = await client.query<{ count: number }>(
        `select count(*)::int as count from "resources" where "created_at" >= $1`,
        [cutoff],
      )
      target.resources = resourcesTarget.rows[0].count
      const resourcesLegacy = await client.query<{ count: number }>(
        `select count(*)::int as count from "resources" where "created_at" < $1`,
        [cutoff],
      )
      legacy.resources = resourcesLegacy.rows[0].count
    } else {
      const resourcesTarget = await client.query<{ count: number }>(
        `select count(*)::int as count from "resources" where "slug" is not null`,
      )
      target.resources = resourcesTarget.rows[0].count
      const resourcesLegacy = await client.query<{ count: number }>(
        `select count(*)::int as count from "resources" where "slug" is null`,
      )
      legacy.resources = resourcesLegacy.rows[0].count
    }
    target.resourcesReady = resourcesReadyCount
  }
  if (tables.has('_resources_v')) {
    const resourcesVersionLegacy = cutoff
      ? await client.query<{ count: number }>(
        `select count(*)::int as count from "_resources_v" where "created_at" < $1
           or "parent_id" in (select "id" from "resources" where "created_at" < $1)`,
        [cutoff],
      )
      : await client.query<{ count: number }>(
        `select count(*)::int as count from "_resources_v" where "parent_id" in (
           select "id" from "resources" where "slug" is null
         )`,
      )
    legacy._resources_v = resourcesVersionLegacy.rows[0].count
  }

  let companyName: string | null = null
  if (tables.has('site_settings')) {
    const settings = await client.query<{ company_name: string | null }>(
      `select "company_name" from "site_settings" limit 1`,
    )
    companyName = settings.rows[0]?.company_name ?? null
  }

  const legacyTotal = Object.values(legacy).reduce((sum, count) => sum + count, 0)
  const staleTotal = Object.values(stale).reduce((sum, count) => sum + count, 0)
  const targetCollectionsReady =
    SLUGGED_COLLECTIONS.every(({ collection }) => target[collection] > 0) &&
    (target.home_highlights ?? 0) >= TARGET_HIGHLIGHT_COUNT &&
    (target.resourcesReady ?? 0) >= TARGET_RESOURCE_SLUGS.length

  return {
    schemaReady: true,
    legacy,
    target,
    stale,
    legacyTotal,
    staleTotal,
    companyName,
    needsSync: legacyTotal > 0 || staleTotal > 0 || companyName !== TARGET_COMPANY_NAME || !targetCollectionsReady,
  }
}

export async function cleanupLegacyContent(client: Client): Promise<CleanupResult> {
  const removed: CleanupResult = {}
  await client.query('begin')
  try {
    const tables = await tableNames(client)
    const cutoff = await migrationCutoff(client, tables)

    for (const { collection, versions } of SLUGGED_COLLECTIONS) {
      // Version rows must go before their parent rows: parent_id is ON DELETE SET NULL,
      // so deleting the base documents first would orphan the old version history.
      if (cutoff) {
        const versionResult = await client.query(
          `delete from "${versions}" where "created_at" < $1
             or "parent_id" in (select "id" from "${collection}" where "created_at" < $1)`,
          [cutoff],
        )
        removed[versions] = versionResult.rowCount ?? 0
        const baseResult = await client.query(
          `delete from "${collection}" where "created_at" < $1`,
          [cutoff],
        )
        removed[collection] = baseResult.rowCount ?? 0
      } else {
        const versionResult = await client.query(
          `delete from "${versions}" where "parent_id" in (
             select "id" from "${collection}" where ${LEGACY_SLUG_CONDITION}
           )`,
        )
        removed[versions] = versionResult.rowCount ?? 0
        const baseResult = await client.query(
          `delete from "${collection}" where ${LEGACY_SLUG_CONDITION}`,
        )
        removed[collection] = baseResult.rowCount ?? 0
      }
    }

    if (cutoff) {
      const highlightVersions = await client.query(
        `delete from "_home_highlights_v" where "created_at" < $1
           or "parent_id" in (select "id" from "home_highlights" where "created_at" < $1)`,
        [cutoff],
      )
      removed._home_highlights_v = highlightVersions.rowCount ?? 0
      const highlights = await client.query(
        `delete from "home_highlights" where "created_at" < $1`,
        [cutoff],
      )
      removed.home_highlights = highlights.rowCount ?? 0

      const resourceVersions = await client.query(
        `delete from "_resources_v" where "created_at" < $1
           or "parent_id" in (select "id" from "resources" where "created_at" < $1)`,
        [cutoff],
      )
      removed._resources_v = resourceVersions.rowCount ?? 0
      const resourceDocs = await client.query(
        `delete from "resources" where "created_at" < $1`,
        [cutoff],
      )
      removed.resources = resourceDocs.rowCount ?? 0
    } else {
      const highlightVersions = await client.query(
        `delete from "_home_highlights_v" where "parent_id" in (
           select "id" from "home_highlights" where "slug" is null
         )`,
      )
      removed._home_highlights_v = highlightVersions.rowCount ?? 0
      const highlights = await client.query(
        `delete from "home_highlights" where "slug" is null`,
      )
      removed.home_highlights = highlights.rowCount ?? 0

      const resourceVersions = await client.query(
        `delete from "_resources_v" where "parent_id" in (
           select "id" from "resources" where "slug" is null
         )`,
      )
      removed._resources_v = resourceVersions.rowCount ?? 0
      const resourceDocs = await client.query(
        `delete from "resources" where "slug" is null`,
      )
      removed.resources = resourceDocs.rowCount ?? 0
    }

    // 旧库/手工导入可能让自增序列落后于现有最大 id；清理后同步序列，
    // 避免后续创建目标文档时撞上已有主键。
    const sequenceTables = [
      ...SLUGGED_COLLECTIONS.flatMap(item => [item.collection, item.versions]),
      'resources',
      '_resources_v',
      'home_highlights',
      '_home_highlights_v',
    ]
    for (const table of sequenceTables) {
      const exists = await client.query<{ reg: string | null }>(
        `select to_regclass($1)::text as reg`,
        [`"${table}"`],
      )
      if (!exists.rows[0].reg) continue
      const sequence = await client.query<{ seq: string | null; max_id: number | null }>(
        `select pg_get_serial_sequence($1, 'id') as seq, (select max("id") from "${table}") as max_id`,
        [`"${table}"`],
      )
      const seq = sequence.rows[0]?.seq
      if (!seq) continue
      const maxId = sequence.rows[0]?.max_id ?? 0
      await client.query(
        `select setval($1, $2, $3)`,
        [seq, maxId > 0 ? maxId : 1, maxId > 0],
      )
    }

    await client.query('commit')
  } catch (error) {
    await client.query('rollback')
    throw error
  }
  return removed
}
