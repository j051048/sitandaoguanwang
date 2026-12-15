/**
 * C03 证据脚本：连接池与数据库容量体检。
 * 只读；默认连 .env.local 的本地库，可选 --base 测健康检查端点开销。
 * 用法：node --env-file=.env.local scripts/pool-audit.mjs [--base http://127.0.0.1:3411]
 */
import { Pool } from 'pg'

const args = process.argv.slice(2)
const base = args.includes('--base') ? args[args.indexOf('--base') + 1] : ''
const url = process.env.DATABASE_URL
if (!url) {
  console.error('[pool-audit] 缺少 DATABASE_URL，请用 node --env-file=.env.local 运行。')
  process.exit(1)
}

function percentile(values, ratio) {
  const sorted = [...values].sort((a, b) => a - b)
  return sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * ratio))]
}

async function timed(fn) {
  const started = performance.now()
  const value = await fn()
  return { value, ms: performance.now() - started }
}

async function runLevel(pool, level, total) {
  const samples = []
  let errors = 0
  let busy = 0
  const started = performance.now()
  let next = 0
  async function worker() {
    while (next < total) {
      next += 1
      try {
        const { ms } = await timed(() => pool.query('SELECT 1 AS ok'))
        samples.push(ms)
      } catch {
        errors += 1
      }
    }
  }
  await Promise.all(Array.from({ length: level }, worker))
  const wall = performance.now() - started
  return {
    concurrency: level,
    requests: total,
    errors,
    rps: Math.round((total / wall) * 1000 * 10) / 10,
    p50Ms: Math.round(percentile(samples, 0.5) * 10) / 10,
    p95Ms: Math.round(percentile(samples, 0.95) * 10) / 10,
    p99Ms: Math.round(percentile(samples, 0.99) * 10) / 10,
  }
}

async function main() {
  const probe = new Pool({ connectionString: url, max: 1 })
  const settings = await probe.query(`SELECT current_setting('max_connections') AS max_connections, current_database() AS db`)
  const activity = await probe.query(`SELECT state, count(*)::int AS count FROM pg_stat_activity WHERE datname = current_database() GROUP BY state ORDER BY state NULLS FIRST`)
  const slow = await probe.query(`SELECT count(*)::int AS count FROM pg_stat_activity WHERE datname = current_database() AND state = 'active' AND now() - query_start > interval '2 seconds'`)

  const levels = [5, 10, 20]
  const results = []
  for (const level of levels) {
    const pool = new Pool({ connectionString: url, max: Math.max(level, 5), connectionTimeoutMillis: 5000 })
    results.push(await runLevel(pool, level, level * 10))
    await pool.end()
  }
  await probe.end()

  const health = []
  if (base) {
    for (let index = 0; index < 5; index += 1) {
      const { ms } = await timed(async () => {
        const response = await fetch(base.replace(/\/$/, '') + '/api/health', { cache: 'no-store' })
        return response.status
      })
      health.push(Math.round(ms * 10) / 10)
    }
  }

  console.log(JSON.stringify({
    generatedAt: new Date().toISOString(),
    database: { maxConnections: Number(settings.rows[0]?.max_connections || 0), name: settings.rows[0]?.db },
    activity: activity.rows,
    activeQueriesOver2s: slow.rows[0]?.count || 0,
    pools: { payload: 5, inquiries: 2, cron: 1, rum: 1, instancesExpected: 1 },
    levels: results,
    health: { samples: health, medianMs: health.length ? percentile(health, 0.5) : null },
    notes: [
      '本地单实例：Payload 5 + 咨询 2 + 定时任务 1 + RUM 1 = 预留 9 条连接，低于 max_connections。',
      'health 探针每次新建一个池再销毁，属于既有行为；本脚本只测量其开销，未改默认值。',
    ],
  }, null, 2))
}

main().catch((error) => {
  console.error('[pool-audit] 失败', error instanceof Error ? error.message : error)
  process.exit(1)
})
