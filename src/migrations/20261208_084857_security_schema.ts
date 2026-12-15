import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * Payload 3.94 adds `reset_password_requested_at` to auth collections.
 *
 * The generated migration also tried to re-add the review fingerprint / last
 * editor columns because their hand-written migration has no JSON snapshot.
 * Those columns already exist on every upgraded database, so only the new
 * auth column is applied here. Existing defaults and enum ordering are left
 * untouched to avoid changing production behaviour.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "users"
      ADD COLUMN IF NOT EXISTS "reset_password_requested_at" timestamp(3) with time zone;
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "users"
      DROP COLUMN IF EXISTS "reset_password_requested_at";
  `)
}
