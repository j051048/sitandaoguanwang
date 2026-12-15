import { type MigrateUpArgs, type MigrateDownArgs, sql } from '@payloadcms/db-postgres'

const tables = ['products', 'solutions', 'articles', 'cases']
const fields = ['english_title', 'english_description', 'english_body']

// Nullable overrides preserve the existing English catalogue until staff publish their own text.
function statements(add: boolean) {
  return tables.flatMap(name => [name, `_${name}_v`].map(table => {
    const prefix = table.startsWith('_') ? 'version_' : ''
    const columns = fields.map(field => add
      ? `ADD COLUMN IF NOT EXISTS "${prefix}${field}" varchar`
      : `DROP COLUMN IF EXISTS "${prefix}${field}"`)
    return `ALTER TABLE "${table}" ${columns.join(', ')};`
  })).join('\n')
}
export async function up({ db }: MigrateUpArgs) { await db.execute(sql.raw(statements(true))) }
export async function down({ db }: MigrateDownArgs) { await db.execute(sql.raw(statements(false))) }
