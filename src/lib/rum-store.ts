import { sharedPool } from './runtime-metrics'
import { Pool } from 'pg'
import type { RumSample } from './rum'

/** RUM 采样表很小，单连接池即可，避免再占一份数据库连接预算。 */
let pool: Pool | null = null
function database() {
  if (!pool) pool = sharedPool('rum')
  return pool
}

export async function insertRumSample(sample: RumSample) {
  await database().query('INSERT INTO rum_samples (metric, value, route, device) VALUES ($1, $2, $3, $4)', [sample.metric, Math.round(sample.value * 1000) / 1000, sample.route, sample.device])
}

export async function readRumRows(days = 7): Promise<RumSample[]> {
  const result = await database().query<{ metric: string; value: string; route: string; device: string }>(
    `SELECT metric, value::text AS value, route, device FROM rum_samples WHERE created_at >= now() - ($1 || ' days')::interval ORDER BY created_at DESC LIMIT 5000`,
    [String(days)],
  )
  return result.rows.map((row) => ({ metric: row.metric as RumSample['metric'], value: Number(row.value), route: row.route, device: row.device as RumSample['device'] }))
}

export async function closeRumPool() {
  if (!pool) return
  const current = pool
  pool = null
  await current.end()
}
