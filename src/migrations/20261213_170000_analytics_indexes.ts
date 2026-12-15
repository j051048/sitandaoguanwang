import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    CREATE INDEX IF NOT EXISTS "inquiries_created_at_idx" ON "inquiries" USING btree ("created_at");
    CREATE INDEX IF NOT EXISTS "inquiries_source_created_idx" ON "inquiries" USING btree ("source_page", "created_at");
    CREATE INDEX IF NOT EXISTS "inquiries_lead_converted_idx" ON "inquiries" USING btree ("lead_id", "converted_at");
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    DROP INDEX IF EXISTS "inquiries_lead_converted_idx";
    DROP INDEX IF EXISTS "inquiries_source_created_idx";
    DROP INDEX IF EXISTS "inquiries_created_at_idx";
  `)
}
