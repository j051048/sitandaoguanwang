import { sql, type MigrateUpArgs, type MigrateDownArgs } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs) {
  await db.execute(sql`
    ALTER TABLE home_highlights ADD COLUMN school_intro varchar, ADD COLUMN school_intro_en varchar;
    ALTER TABLE _home_highlights_v ADD COLUMN version_school_intro varchar, ADD COLUMN version_school_intro_en varchar;
  `)
}

export async function down({ db }: MigrateDownArgs) {
  await db.execute(sql`
    ALTER TABLE _home_highlights_v DROP COLUMN version_school_intro, DROP COLUMN version_school_intro_en;
    ALTER TABLE home_highlights DROP COLUMN school_intro, DROP COLUMN school_intro_en;
  `)
}
