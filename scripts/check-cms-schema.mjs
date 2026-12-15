import { Pool } from 'pg'
import { pathToFileURL } from 'node:url'

const contentTables = ['articles', 'products', 'solutions', 'cases', 'resources', 'home_highlights']
const workflowColumns = [
  'review_note', 'reviewed_by_id', 'submitted_at', 'reviewed_at', 'deleted_at',
  'publish_at', 'publish_attempts', 'last_publish_error', 'review_fingerprint', 'last_edited_by_id',
]

export async function checkCmsSchema(db) {
  const required = {
    users: ['id'], inquiries: ['id', 'mode', 'selector_brief', 'selector_digest'], site_settings: ['id'],
    media: ['id', 'alt', 'filename', 'deleted_at'],
    payload_locked_documents_rels: ['leads_id', 'knowledge_id', 'seo_audits_id', 'audit_logs_id'],
  }
  for (const table of contentTables) {
    required[table] = ['id', 'title', ...workflowColumns]
    required[`_${table}_v`] = ['parent_id', ...workflowColumns.map(column => `version_${column}`)]
  }
  required.home_highlights.push('school_intro', 'school_intro_en')
  required._home_highlights_v.push('version_school_intro', 'version_school_intro_en')
  const { rows } = await db.query(
    "SELECT table_name, column_name FROM information_schema.columns WHERE table_schema = 'public' AND table_name = ANY($1::text[])",
    [Object.keys(required)],
  )
  const actual = new Set(rows.map(row => `${row.table_name}.${row.column_name}`))
  const missing = Object.entries(required).flatMap(([table, columns]) =>
    columns.map(column => `${table}.${column}`).filter(column => !actual.has(column)),
  )
  if (missing.length) throw new Error(`CMS schema missing: ${missing.join(', ')}`)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required for the CMS schema check')
  const db = new Pool({ connectionString: process.env.DATABASE_URL, max: 1, connectionTimeoutMillis: 5000 })
  try {
    await checkCmsSchema(db)
    console.log('CMS schema check passed')
  } finally {
    await db.end()
  }
}
