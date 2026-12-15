import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Pool } from 'pg'
import { collectDiagnostics } from '../src/lib/diagnostics'
import { runtimeSnapshot, signal, measureRequest, trackPool } from '../src/lib/runtime-metrics'
import { sanitizeFields } from '../src/lib/operational-log'

test('diagnostics do not echo query failures or credentials and recover on next healthy probe', async () => {
  const pool = { query: async () => { throw Error('SELECT password FROM users 13800000000') } } as unknown as Pool
  const failed = await collectDiagnostics({pool})
  assert.equal(failed.database.ok,false)
  assert.doesNotMatch(JSON.stringify(failed),/SELECT|13800000000/)
  const ok = {query: async () => ({rows:[{max:100,reserved:3,connected:6}]})} as unknown as Pool
  const info = await collectDiagnostics({pool:ok})
  assert.ok(info.database.ok)
  assert.equal(info.budget?.spare, 92 - 14 * info.budget!.instances)
  assert(!info.runtime.incidents.includes('diagnostics'))
  assert.deepEqual(sanitizeFields({note:'SELECT x',data:{phone:'123'},token:'abc',reason:'13800000000',count:3}),{count:3})
})

test('each incident is suppressed inside its window and recovers exactly once', () => {
  for (const key of ['db_down','db_slow','notifications_backlog','follow-ups_backlog','schedule_publish','notification_delivery']) {
    assert.equal(signal(key,true,10),true)
    assert.equal(signal(key,true,11),false)
    assert.equal(signal(key,false,12),true)
    assert.equal(signal(key,false,13),false)
  }
})

test('alert endpoint offline has bounded failure and recovery without leaking data', async () => {
  const old = process.env.OPS_ALERT_WEBHOOK
  const id = process.env.BACKEND_VERIFY_RUN_ID
  delete process.env.BACKEND_VERIFY_RUN_ID
  const original = global.fetch
  const sent: string[] = []
  try {
    process.env.OPS_ALERT_WEBHOOK = 'http://127.0.0.1:1'
    global.fetch = async (_url, init) => {
      sent.push(String(init?.body))
      if(sent.length === 1) throw Error('unavailable')
      return new Response(null,{status:204})
    }
    signal('unreachable_receiver',true)
    await Promise.resolve()
    assert.ok(runtimeSnapshot().incidents.includes('alert_channel'))
    signal('unreachable_receiver',false)
    await Promise.resolve()
    assert.equal(sent.length,2)
    assert(!runtimeSnapshot().incidents.includes('alert_channel'))
  } finally {
    global.fetch = original
    if (id) process.env.BACKEND_VERIFY_RUN_ID=id
    if (old) process.env.OPS_ALERT_WEBHOOK=old
    else delete process.env.OPS_ALERT_WEBHOOK
  }
})

test('request timing counts 503 as failure and records recovery', async () => {
  for(const status of [503,200]) await measureRequest('verification',async()=>new Response(null,{status}))
  const stats = runtimeSnapshot().series['request.verification']
  assert.equal(stats.failures,1)
  assert.ok(stats.lastSuccess)
  assert.equal(stats.count,2)
})

test('unavailable local database produces a measured connection error', async () => {
  const pool = trackPool('health',new Pool({host:'127.0.0.1',port:1,connectionTimeoutMillis:150}))
  try {
    await assert.rejects(pool.query('SELECT 1'))
    assert.equal(runtimeSnapshot().series['health.wait'].failures,1)
  } finally { await pool.end() }
})
