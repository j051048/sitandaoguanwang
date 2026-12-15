import { Pool, type PoolClient } from 'pg'
import { logEvent } from './operational-log'

export const limits = { cms: 5, inquiry: 2, analytics: 2, rum: 1, health: 1, cron: 3 } as const
type Name = keyof typeof limits
type Series = { count: number; samples: number[]; failures: number; lastSuccess?: string; lastError?: string }
type Incident = { at: number; event: string }
const host = globalThis as typeof globalThis & { zhzMetrics?: {
  series: Map<string, Series>; pools: Map<Name, Pool>; incidents: Map<string, Incident>; clients: WeakSet<PoolClient>
} }
const state = host.zhzMetrics ??= { series: new Map<string, Series>(), pools: new Map<Name, Pool>(), incidents: new Map<string, Incident>(), clients: new WeakSet<PoolClient>() }

export function signal(key: string, failed: boolean, now = Date.now()) {
  const old = state.incidents.get(key)
  const cooldown = Math.max(1, Number(process.env.OPS_ALERT_COOLDOWN_SECONDS) || 1800) * 1000
  if (failed ? old && now - old.at < cooldown : !old) return false
  const event = failed ? key : key + '_recovered'
  if (failed) state.incidents.set(key, { at: now, event })
  else state.incidents.delete(key)
  logEvent(failed ? 'warn' : 'info', event)
  const url = process.env.OPS_ALERT_WEBHOOK
  if (url && key !== 'alert_channel' && !process.env.BACKEND_VERIFY_RUN_ID) {
    void fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, redirect: 'error',
      body: JSON.stringify({ event, failed, at: new Date(now).toISOString() }), signal: AbortSignal.timeout(2500),
    }).then(r => { void r.body?.cancel().catch(() => {}); signal('alert_channel', !r.ok) }, () => signal('alert_channel', true))
  }
  return true
}

export function record(name: string, value: number, error?: string) {
  const row: Series = state.series.get(name) ?? { samples: [], failures: 0, count: 0 }
  row.count++
  row.samples.push(value)
  if (row.samples.length > 512) row.samples.shift()
  if (error) { row.failures++; row.lastError = error }
  else row.lastSuccess = new Date().toISOString()
  state.series.set(name, row)
}
function stats(s: Series) {
  const { samples, ...other } = s
  const sorted = [...samples].sort((a,b) => a-b)
  return { ...other, n: sorted.length, p95: Math.round(sorted[Math.ceil(sorted.length*.95)-1]*100)/100 }
}
export function runtimeSnapshot() {
  const series = Object.fromEntries(Array.from(state.series, ([key, row]) => [key, stats(row)]))
  const pools = Object.entries(limits).map(([name,max]) => {
    const pool = state.pools.get(name as Name)
    const idle = pool?.idleCount ?? 0
    return { name, max, idle, active: (pool?.totalCount ?? 0)-idle, waiting: pool?.waitingCount ?? 0 }
  })
  return { pools, series, incidents: Array.from(state.incidents.keys()), perProcess: pools.reduce((n,p) => n+p.max,0) }
}

// pg supports both callbacks and promises. Preserve the original client, release and result types.
function timeCall(target: Pool | PoolClient, method: 'connect' | 'query', name: string) {
  const original = target[method] as (...args: unknown[]) => unknown
  Object.defineProperty(target, method, { configurable: true, writable: true, value: function(this: unknown, ...args: unknown[]) {
    const start = performance.now()
    let done = false
    const finish = (err?: unknown) => {
      if (done) return
      done = true
      const ms = performance.now()-start
      record(name, ms, err ? method : undefined)
      signal(name + '_failure', !!err)
      if (method === 'query' && !err) {
        record('db.all',ms)
        signal(name + '_slow', ms > (Number(process.env.OPS_SLOW_QUERY_MS) || 500))
      }
    }
    const last = args.at(-1)
    if (typeof last === 'function') args[args.length-1] = function(this: unknown, ...result: unknown[]) {
      finish(result[0])
      return Reflect.apply(last,this,result)
    }
    try {
      const result = original.apply(this,args)
      if (result instanceof Promise) result.then(() => finish(), finish)
      return result
    } catch (error) { finish(error); throw error }
  } })
}

export function trackPool(name: Name, pool: Pool) {
  if (state.pools.get(name) === pool) return pool
  state.pools.set(name,pool)
  timeCall(pool,'connect',name + '.wait')
  pool.on('acquire', client => {
    if (state.clients.has(client)) return
    state.clients.add(client)
    timeCall(client,'query',name + '.query')
  })
  pool.on('error', () => signal(name + '.wait_failure',true))
  return pool
}
export function sharedPool(name: Exclude<Name,'cms'>) {
  const pool = state.pools.get(name)
  if (pool && !pool.ended && !pool.ending) return pool
  return trackPool(name,new Pool({ connectionString: process.env.DATABASE_URL, max: limits[name],
    connectionTimeoutMillis: name === 'health' ? 3000 : name === 'rum' ? 4000 : 5000,
    ...(name === 'health' ? { query_timeout: 5000 } : {}) }))
}
export async function measureRequest(route: string, run: () => Promise<Response>) {
  const start = performance.now()
  let status = 500
  try {
    const response = await run()
    status = response.status
    return response
  } finally {
    const ms = Math.round(performance.now()-start)
    record('request.'+route,ms,status >= 400 ? 'http_'+status : undefined)
    if (status >= 500 || ms >= 1000) logEvent(status >= 500 ? 'error':'warn','request_complete',{route,ms,status})
    if (status >= 500 || status < 400) signal('request_'+route,status>=500)
  }
}
