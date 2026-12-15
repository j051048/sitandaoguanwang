import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

const contentTables = ['solutions', 'products', 'cases', 'articles', 'resources'] as const
const versionTables = contentTables.map((table) => `_${table}_v`)

/**
 * Bind an approval to the exact content that was reviewed.
 *
 * - `review_fingerprint` stores a content-only hash captured on submit/approve.
 * - `last_edited_by_id` tells the reviewer who changed the content after submit.
 *
 * Both fields exist on public tables and on Payload version tables so drafts,
 * restores, and admin version views stay consistent.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  for (const table of contentTables) {
    await db.execute(sql.raw(`
      ALTER TABLE "${table}" ADD COLUMN IF NOT EXISTS "review_fingerprint" varchar;
      ALTER TABLE "${table}" ADD COLUMN IF NOT EXISTS "last_edited_by_id" integer;
      ALTER TABLE "${table}" DROP CONSTRAINT IF EXISTS "${table}_last_edited_by_id_users_id_fk";
      ALTER TABLE "${table}" ADD CONSTRAINT "${table}_last_edited_by_id_users_id_fk"
        FOREIGN KEY ("last_edited_by_id") REFERENCES "users"("id") ON DELETE SET NULL;
      CREATE INDEX IF NOT EXISTS "${table}_last_edited_by_id_idx" ON "${table}" ("last_edited_by_id");
    `))
  }

  for (const table of versionTables) {
    await db.execute(sql.raw(`
      ALTER TABLE "${table}" ADD COLUMN IF NOT EXISTS "version_review_fingerprint" varchar;
      ALTER TABLE "${table}" ADD COLUMN IF NOT EXISTS "version_last_edited_by_id" integer;
      ALTER TABLE "${table}" DROP CONSTRAINT IF EXISTS "${table}_version_last_edited_by_id_users_id_fk";
      ALTER TABLE "${table}" ADD CONSTRAINT "${table}_version_last_edited_by_id_users_id_fk"
        FOREIGN KEY ("version_last_edited_by_id") REFERENCES "users"("id") ON DELETE SET NULL;
      CREATE INDEX IF NOT EXISTS "${table}_version_last_edited_by_id_idx" ON "${table}" ("version_last_edited_by_id");
    `))
  }
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  for (const table of [...versionTables].reverse()) {
    await db.execute(sql.raw(`
      DROP INDEX IF EXISTS "${table}_version_last_edited_by_id_idx";
      ALTER TABLE "${table}" DROP CONSTRAINT IF EXISTS "${table}_version_last_edited_by_id_users_id_fk";
      ALTER TABLE "${table}" DROP COLUMN IF EXISTS "version_last_edited_by_id";
      ALTER TABLE "${table}" DROP COLUMN IF EXISTS "version_review_fingerprint";
    `))
  }

  for (const table of [...contentTables].reverse()) {
    await db.execute(sql.raw(`
      DROP INDEX IF EXISTS "${table}_last_edited_by_id_idx";
      ALTER TABLE "${table}" DROP CONSTRAINT IF EXISTS "${table}_last_edited_by_id_users_id_fk";
      ALTER TABLE "${table}" DROP COLUMN IF EXISTS "last_edited_by_id";
      ALTER TABLE "${table}" DROP COLUMN IF EXISTS "review_fingerprint";
    `))
  }
}
