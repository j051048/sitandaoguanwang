import { type MigrateUpArgs, type MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs) {
  await db.execute(sql`ALTER TABLE "inquiries" ADD COLUMN IF NOT EXISTS "selector_brief" varchar,
    ADD COLUMN IF NOT EXISTS "selector_digest" varchar;`)
}
export async function down({ db }: MigrateDownArgs) {
  await db.execute(sql`ALTER TABLE "inquiries" DROP COLUMN IF EXISTS "selector_brief",
    DROP COLUMN IF EXISTS "selector_digest";`)
}
