import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { notifyInquiry } from '../src/lib/inquiries'
import { Pool } from 'pg'
import { getCMS, readView, readDetail } from '../src/lib/catalog'
import { runtimeSnapshot, trackPool } from '../src/lib/runtime-metrics'
import { collectDiagnostics } from '../src/lib/diagnostics'

async function run() {
  const env = process.env
  assert(env.BACKEND_VERIFY_RUN_ID && env.DATABASE_URL && env.SEED_ADMIN_EMAIL === 'admin@verification.invalid')
  assert.equal(new URL(env.DATABASE_URL).hostname,'127.0.0.1')
  const pool = trackPool('health',new Pool({ connectionString:env.DATABASE_URL,max:1,connectionTimeoutMillis:180 }))
  assert.equal((await pool.query('SELECT run_id FROM backend_verify_identity')).rows[0].run_id,env.BACKEND_VERIFY_RUN_ID)
  const cms = await getCMS()
  const operations = {
    full: async () => Object.fromEntries(await Promise.all((['products','solutions','articles','cases','resources'] as const).map(async collection => {
      const data = await cms.find({collection,depth:1,pagination:false,overrideAccess:false,sort:'sortOrder',where:{_status:{equals:'published'}}})
      return [collection,data.docs]
    }))),
    cards: () => readView(cms,'cards'),
    detail: () => readDetail(cms,'products','efd-f1150'),
    search: () => readView(cms,'search'),
    compare: () => readView(cms,'compare'),
    sitemap: () => readView(cms,'sitemap'),
  }
  const count = () => runtimeSnapshot().series['cms.query']?.count ?? 0
  for (const [op,read] of Object.entries(operations)) {
    const samples = []
    let bytes = 0, queries = 0
    for (let i = 0; i < 11; i++) {
      const initial = count(), start = performance.now()
      const result = await read()
      assert(result)
      if (i) samples.push(performance.now()-start)
      bytes = Buffer.byteLength(JSON.stringify(result))
      queries = count()-initial
    }
    samples.sort((a,b)=>a-b)
    console.log('PROFILE',op,bytes,queries,samples[4].toFixed(2),samples[9].toFixed(2))
    assert(queries > 0 && bytes > 100)
  }
  // Exhaust only our private test pool. No server process or other session is interrupted.
  const held = await pool.connect()
  const blocked = pool.query('SELECT 1')
  assert.equal(pool.waitingCount,1)
  await assert.rejects(blocked)
  held.release()
  await pool.query('SELECT 1')
  assert(!runtimeSnapshot().incidents.includes('health.wait_failure'))
  await pool.query('SELECT pg_sleep(0.55)')
  assert(runtimeSnapshot().incidents.includes('health.query_slow'))
  await pool.query('SELECT 1')
  assert(!runtimeSnapshot().incidents.includes('health.query_slow'))
  const client = await pool.connect()
  client.release(true)
  assert((await collectDiagnostics({pool})).database.ok)
  const stats = runtimeSnapshot()
  console.log('PASS timeout, recovery, slow query, new connection',stats.series['health.wait'], stats.series['cms.wait'])
  const receiver = env.INQUIRY_WEBHOOK_URL
  assert(receiver && new URL(receiver).hostname === '127.0.0.1')
  const id = (await pool.query(`INSERT INTO inquiries(reference,mode,contact,status,source_page,created_at,consent_at,intent,request_id,updated_at,notification_status)
    VALUES ($1,'general','example@example.invalid','new','/contact',now(),now(),'solution',$1,now(),'pending') RETURNING id`,[randomUUID()])).rows[0].id
  try {
    env.INQUIRY_WEBHOOK_URL = 'http://127.0.0.1:1/unavailable'
    for (let attempt = 0; attempt < 2; attempt++) {
      assert.equal(await notifyInquiry({id}), 'failed')
      assert(runtimeSnapshot().incidents.includes('notification_delivery'))
      await pool.query('UPDATE inquiries SET notification_next_attempt_at = now() WHERE id=$1',[id])
    }
    env.INQUIRY_WEBHOOK_URL = receiver
    assert.equal(await notifyInquiry({id}), 'sent')
    assert(!runtimeSnapshot().incidents.includes('notification_delivery'))
    console.log('PASS failed delivery twice, then recovered on local receiver')
  } finally {
    env.INQUIRY_WEBHOOK_URL = receiver
    await pool.query('DELETE FROM inquiries WHERE id=$1',[id])
    await pool.end()
  }
}
run().then(()=>process.exit(0)).catch(e=>{ console.error('verification failed',e.name,e.code,e.stack?.split('\n').find((s:string)=>s.includes('stage3-measure.ts')));process.exit(1) })
