import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

const contentTables = ['solutions', 'products', 'cases', 'articles', 'resources'] as const
const versionTables = contentTables.map((table) => `_${table}_v`)

export async function up({ db }: MigrateUpArgs): Promise<void> {
  for (const table of contentTables) {
    await db.execute(sql.raw(`
      ALTER TABLE "${table}" ADD COLUMN IF NOT EXISTS "review_note" text;
      ALTER TABLE "${table}" ADD COLUMN IF NOT EXISTS "submitted_at" timestamp(3) with time zone;
      ALTER TABLE "${table}" ADD COLUMN IF NOT EXISTS "reviewed_at" timestamp(3) with time zone;
      ALTER TABLE "${table}" ADD COLUMN IF NOT EXISTS "reviewed_by_id" integer;
      ALTER TABLE "${table}" ADD COLUMN IF NOT EXISTS "deleted_at" timestamp(3) with time zone;
      ALTER TABLE "${table}" DROP CONSTRAINT IF EXISTS "${table}_reviewed_by_id_users_id_fk";
      ALTER TABLE "${table}" ADD CONSTRAINT "${table}_reviewed_by_id_users_id_fk"
        FOREIGN KEY ("reviewed_by_id") REFERENCES "users"("id") ON DELETE SET NULL;
      CREATE INDEX IF NOT EXISTS "${table}_reviewed_by_id_idx" ON "${table}" ("reviewed_by_id");
      CREATE INDEX IF NOT EXISTS "${table}_deleted_at_idx" ON "${table}" ("deleted_at");
    `))
  }

  for (const table of versionTables) {
    await db.execute(sql.raw(`
      ALTER TABLE "${table}" ADD COLUMN IF NOT EXISTS "version_review_note" text;
      ALTER TABLE "${table}" ADD COLUMN IF NOT EXISTS "version_submitted_at" timestamp(3) with time zone;
      ALTER TABLE "${table}" ADD COLUMN IF NOT EXISTS "version_reviewed_at" timestamp(3) with time zone;
      ALTER TABLE "${table}" ADD COLUMN IF NOT EXISTS "version_reviewed_by_id" integer;
      ALTER TABLE "${table}" ADD COLUMN IF NOT EXISTS "version_deleted_at" timestamp(3) with time zone;
      ALTER TABLE "${table}" DROP CONSTRAINT IF EXISTS "${table}_version_reviewed_by_id_users_id_fk";
      ALTER TABLE "${table}" ADD CONSTRAINT "${table}_version_reviewed_by_id_users_id_fk"
        FOREIGN KEY ("version_reviewed_by_id") REFERENCES "users"("id") ON DELETE SET NULL;
      CREATE INDEX IF NOT EXISTS "${table}_version_reviewed_by_id_idx" ON "${table}" ("version_reviewed_by_id");
      CREATE INDEX IF NOT EXISTS "${table}_version_deleted_at_idx" ON "${table}" ("version_deleted_at");
    `))
  }

  await db.execute(sql.raw(`
    ALTER TABLE "media" ADD COLUMN IF NOT EXISTS "deleted_at" timestamp(3) with time zone;
    CREATE INDEX IF NOT EXISTS "media_deleted_at_idx" ON "media" ("deleted_at");
  `))

  for (const table of contentTables) {
    await db.execute(
      sql.raw(
        `ALTER TYPE "public"."enum_${table}_review_status" ADD VALUE IF NOT EXISTS 'changes_requested';`,
      ),
    )
    await db.execute(
      sql.raw(
        `ALTER TYPE "public"."enum__${table}_v_version_review_status" ADD VALUE IF NOT EXISTS 'changes_requested';`,
      ),
    )
  }
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  for (const table of contentTables) {
    await db.execute(sql.raw(`
      UPDATE "${table}" SET "review_status" = 'draft' WHERE "review_status" = 'changes_requested';
      ALTER TABLE "${table}" ALTER COLUMN "review_status" DROP DEFAULT;
      ALTER TABLE "${table}" ALTER COLUMN "review_status" TYPE varchar(50) USING "review_status"::text;
      DROP TYPE IF EXISTS "public"."enum_${table}_review_status";
      CREATE TYPE "public"."enum_${table}_review_status" AS ENUM('draft', 'pending', 'approved');
      ALTER TABLE "${table}" ALTER COLUMN "review_status" TYPE "public"."enum_${table}_review_status"
        USING "review_status"::"public"."enum_${table}_review_status";
      ALTER TABLE "${table}" ALTER COLUMN "review_status" SET DEFAULT 'draft';
      DROP INDEX IF EXISTS "${table}_reviewed_by_id_idx";
      DROP INDEX IF EXISTS "${table}_deleted_at_idx";
      ALTER TABLE "${table}" DROP CONSTRAINT IF EXISTS "${table}_reviewed_by_id_users_id_fk";
      ALTER TABLE "${table}" DROP COLUMN IF EXISTS "review_note";
      ALTER TABLE "${table}" DROP COLUMN IF EXISTS "submitted_at";
      ALTER TABLE "${table}" DROP COLUMN IF EXISTS "reviewed_at";
      ALTER TABLE "${table}" DROP COLUMN IF EXISTS "reviewed_by_id";
      ALTER TABLE "${table}" DROP COLUMN IF EXISTS "deleted_at";
    `))
  }

  for (const table of versionTables) {
    await db.execute(sql.raw(`
      UPDATE "${table}" SET "version_review_status" = 'draft' WHERE "version_review_status" = 'changes_requested';
      ALTER TABLE "${table}" ALTER COLUMN "version_review_status" DROP DEFAULT;
      ALTER TABLE "${table}" ALTER COLUMN "version_review_status" TYPE varchar(50) USING "version_review_status"::text;
      DROP TYPE IF EXISTS "public"."enum__${table.replace(/^_|_v$/g, '')}_v_version_review_status";
      CREATE TYPE "public"."enum__${table.replace(/^_|_v$/g, '')}_v_version_review_status" AS ENUM('draft', 'pending', 'approved');
      ALTER TABLE "${table}" ALTER COLUMN "version_review_status" TYPE "public"."enum__${table.replace(/^_|_v$/g, '')}_v_version_review_status"
        USING "version_review_status"::"public"."enum__${table.replace(/^_|_v$/g, '')}_v_version_review_status";
      ALTER TABLE "${table}" ALTER COLUMN "version_review_status" SET DEFAULT 'draft';
      DROP INDEX IF EXISTS "${table}_version_reviewed_by_id_idx";
      DROP INDEX IF EXISTS "${table}_version_deleted_at_idx";
      ALTER TABLE "${table}" DROP CONSTRAINT IF EXISTS "${table}_version_reviewed_by_id_users_id_fk";
      ALTER TABLE "${table}" DROP COLUMN IF EXISTS "version_review_note";
      ALTER TABLE "${table}" DROP COLUMN IF EXISTS "version_submitted_at";
      ALTER TABLE "${table}" DROP COLUMN IF EXISTS "version_reviewed_at";
      ALTER TABLE "${table}" DROP COLUMN IF EXISTS "version_reviewed_by_id";
      ALTER TABLE "${table}" DROP COLUMN IF EXISTS "version_deleted_at";
    `))
  }

  await db.execute(sql.raw(`
    DROP INDEX IF EXISTS "media_deleted_at_idx";
    ALTER TABLE "media" DROP COLUMN IF EXISTS "deleted_at";
  `))
}
