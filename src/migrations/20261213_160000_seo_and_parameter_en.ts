import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

const CONTENT_TABLES = ['products', 'solutions', 'articles', 'cases']
const VERSION_TABLES = ['_products_v', '_solutions_v', '_articles_v', '_cases_v']
const SEO_COLUMNS = ['seo_title', 'seo_description', 'seo_title_en', 'seo_description_en']

export async function up({ db }: MigrateUpArgs): Promise<void> {
  for (const table of ['products_parameters', '_products_v_version_parameters']) {
    await db.execute(sql.raw(`ALTER TABLE "${table}" ADD COLUMN IF NOT EXISTS "label_en" varchar;`))
    await db.execute(sql.raw(`ALTER TABLE "${table}" ADD COLUMN IF NOT EXISTS "value_en" varchar;`))
  }
  for (const table of CONTENT_TABLES) {
    for (const column of SEO_COLUMNS) {
      await db.execute(sql.raw(`ALTER TABLE "${table}" ADD COLUMN IF NOT EXISTS "${column}" varchar;`))
    }
  }
  // 版本表的字段名带 version_ 前缀，Payload 生成 SQL 时按 version_seo_title 取值。
  for (const table of VERSION_TABLES) {
    for (const column of SEO_COLUMNS) {
      await db.execute(sql.raw(`ALTER TABLE "${table}" ADD COLUMN IF NOT EXISTS "version_${column}" varchar;`))
    }
  }
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  for (const table of VERSION_TABLES) {
    for (const column of [...SEO_COLUMNS].reverse()) {
      await db.execute(sql.raw(`ALTER TABLE "${table}" DROP COLUMN IF EXISTS "version_${column}";`))
    }
  }
  for (const table of CONTENT_TABLES) {
    for (const column of [...SEO_COLUMNS].reverse()) {
      await db.execute(sql.raw(`ALTER TABLE "${table}" DROP COLUMN IF EXISTS "${column}";`))
    }
  }
  for (const table of ['_products_v_version_parameters', 'products_parameters']) {
    await db.execute(sql.raw(`ALTER TABLE "${table}" DROP COLUMN IF EXISTS "value_en";`))
    await db.execute(sql.raw(`ALTER TABLE "${table}" DROP COLUMN IF EXISTS "label_en";`))
  }
}
