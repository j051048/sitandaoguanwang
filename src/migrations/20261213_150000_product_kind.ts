import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "products" ADD COLUMN IF NOT EXISTS "product_kind" varchar;
    ALTER TABLE "products" ADD COLUMN IF NOT EXISTS "deployment" varchar;
    ALTER TABLE "products" ADD COLUMN IF NOT EXISTS "software_version" varchar;
  `)
  // 版本表的字段名带 version_ 前缀，Payload 生成 SQL 时按 version_product_kind 取值。
  await db.execute(sql`
    ALTER TABLE "_products_v" ADD COLUMN IF NOT EXISTS "version_product_kind" varchar;
    ALTER TABLE "_products_v" ADD COLUMN IF NOT EXISTS "version_deployment" varchar;
    ALTER TABLE "_products_v" ADD COLUMN IF NOT EXISTS "version_software_version" varchar;
  `)
  await db.execute(sql`CREATE INDEX IF NOT EXISTS "products_product_kind_idx" ON "products" ("product_kind");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    DROP INDEX IF EXISTS "products_product_kind_idx";
    ALTER TABLE "_products_v" DROP COLUMN IF EXISTS "version_software_version";
    ALTER TABLE "_products_v" DROP COLUMN IF EXISTS "version_deployment";
    ALTER TABLE "_products_v" DROP COLUMN IF EXISTS "version_product_kind";
    ALTER TABLE "products" DROP COLUMN IF EXISTS "software_version";
    ALTER TABLE "products" DROP COLUMN IF EXISTS "deployment";
    ALTER TABLE "products" DROP COLUMN IF EXISTS "product_kind";
  `)
}
