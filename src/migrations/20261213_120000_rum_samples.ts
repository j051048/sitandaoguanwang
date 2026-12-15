import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'
import { sql } from '@payloadcms/db-postgres'

/** B06 真实用户性能采样：独立小表，不进 CMS 集合，避免后台表单与权限面被撑大。 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "rum_samples" (
      "id" serial PRIMARY KEY NOT NULL,
      "metric" varchar NOT NULL,
      "value" numeric NOT NULL,
      "route" varchar NOT NULL,
      "device" varchar NOT NULL,
      "created_at" timestamp (3) with time zone DEFAULT now() NOT NULL
    );
    CREATE INDEX IF NOT EXISTS "rum_samples_metric_created_idx" ON "rum_samples" USING btree ("metric", "created_at" DESC);
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    DROP INDEX IF EXISTS "rum_samples_metric_created_idx";
    DROP TABLE IF EXISTS "rum_samples";
  `)
}
