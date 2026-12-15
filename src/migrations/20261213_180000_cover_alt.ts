import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

async function migrate(db: MigrateUpArgs['db'], add: boolean) {
  for (const table of ['products', 'articles', 'solutions', 'cases']) {
    for (const [name, prefix] of [[table, ''], ['_' + table + '_v', 'version_']]) {
      for (const key of ['cover_alt', 'cover_alt_en']) {
        const operation = add ? 'ADD COLUMN IF NOT EXISTS' : 'DROP COLUMN IF EXISTS'
        await db.execute(sql.raw('ALTER TABLE "' + name + '" ' + operation + ' "' + prefix + key + '"' + (add ? ' varchar' : '')))
      }
    }
  }
}

export const up = ({ db }: MigrateUpArgs) => migrate(db, true)
export const down = ({ db }: MigrateDownArgs) => migrate(db, false)
