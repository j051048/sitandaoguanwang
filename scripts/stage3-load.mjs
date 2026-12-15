// Only run inside verify-backend --hold. Each level is a sustained mixed workload.
import { Client } from 'pg'
import { randomUUID } from 'node:crypto'
import assert from 'node:assert/strict'
import { setTimeout as delay } from 'node:timers/promises'
const env = process.env
const base = env.NEXT_PUBLIC_SITE_URL
assert.match(base, /^http:\/\/127\.0\.0\.1:\d+$/)
assert.equal(new URL(env.DATABASE_URL).hostname, '127.0.0.1')
assert.equal(new URL(env.INQUIRY_WEBHOOK_URL).hostname, '127.0.0.1')
assert.equal(env.SEED_ADMIN_EMAIL, 'admin@verification.invalid')
assert(env.BACKEND_VERIFY_RUN_ID && env.CRON_SECRET && env.INQUIRY_TRUSTED_PROXY_HEADER === 'x-verify-client-ip')
const db = new Client({ connectionString: env.DATABASE_URL })
await db.connect()
const key = 'load' + randomUUID().replaceAll('-', '').slice(0,10)
const post = (data, headers = {}) => ({ method: 'POST', headers: { 'Content-Type': 'application/json', origin: base, ...headers }, body: JSON.stringify(data) })
const auth = token => ({ headers: { authorization: 'Bearer ' + token } })
const get = (path, opts) => fetch(base + path, { ...opts, redirect: 'error', signal: AbortSignal.timeout(10000) })
let seq = 0
const levels = [1,5,10,20]
const names = ['home','catalog','detail','search','inquiry','inbox','cron']
const receipts = new Map()
const errors = {}
const pct = (a,p) => Math.round(a[Math.ceil(a.length*p)-1] * 10)/10
try {
  assert.equal((await db.query('SELECT run_id FROM backend_verify_identity')).rows[0].run_id, env.BACKEND_VERIFY_RUN_ID)
  const login = await get('/api/users/login', post({ email: env.SEED_ADMIN_EMAIL, password: env.SEED_ADMIN_PASSWORD }))
  const token = (await login.json()).token
  assert.ok(token)
  const headers = { authorization: 'JWT ' + token }
  await db.query(`INSERT INTO inquiries(reference,mode,contact,status,source_page,created_at,consent_at,intent,request_id,updated_at,notification_status)
    SELECT $1::text||n, 'general', $1||n||'@example.invalid','done', $2,now(),now(),'solution',$1||n,now(),'sent' FROM generate_series(1,10000) n`, [key, '/' + key])
  const paths = ['/', '/products', '/products/efd-f1150','/search?q=FD','/api/inquiry','/api/admin/inquiries?q='+key,'/api/cron/notifications']
  async function hit(i) {
    const n = ++seq
    const data = { requestId: randomUUID(), name: 'Test', contact: key.slice(4)+'@example.invalid', intent: 'product', subject: 'Test only', message: 'Isolated acceptance verification message.', sourcePage: '/products', consent: true, website: '' }
    const opts = i===4 ? post(data,{'x-verify-client-ip':'10.'+((n>>16)&255)+'.'+((n>>8)&255)+'.'+(n&255)}) : i===5 ? {headers} : i===6 ? auth(env.CRON_SECRET) : {}
    const res = await get(paths[i],opts)
    const body = await res.text()
    if (res.status !== (i===4 ? 201 : 200)) throw Error(String(res.status))
    if (i < 4) {
      if (!body.includes('<h1') || !body.includes(['食堂','产品','F1150','F1150'][i]) || body.includes('NEXT_HTTP_ERROR_FALLBACK;404')) throw Error('content')
    } else {
      const json = JSON.parse(body)
      if (i===4) {
        if (!json.reference) throw Error('receipt')
        receipts.set(data.requestId, json.reference)
        if (receipts.size % 10 === 1) {
          const repeat = await get(paths[i],opts)
          if (repeat.status!==200 || (await repeat.json()).reference!==json.reference) throw Error('retry')
        }
      }
      if (i===5 && (json.totalDocs!==10000 || json.docs.length!==20 || json.docs.some(d=>'contact' in d))) throw Error('inbox')
      if (i===6 && !json.skipped && !Number.isInteger(json.processed)) throw Error('cron')
    }
    return Buffer.byteLength(body)
  }
  for (let i=0;i<7;i++) { console.log('warm',names[i]); await hit(i) }
  for (const level of levels) {
    const rows = names.map(name=>({name,ms:[],bytes:0,failed:0}))
    const end = performance.now()+30000
    let cursor=0
    await Promise.all(Array.from({length:level}, async ()=>{
      while(performance.now()<end){
        const i=cursor++ % 7, row=rows[i], start=performance.now()
        try { const bytes = await hit(i); row.bytes += bytes } catch(e) {
          row.failed++
          const k=names[i]+'-'+(/^(\d{3}|content|retry|inbox|cron|receipt)$/.test(e.message)?e.message:'network')
          errors[k]=(errors[k]||0)+1
        }
        row.ms.push(performance.now()-start)
        await delay(10)
      }
    }))
    console.log(JSON.stringify({level,rows:rows.map(({name,ms,bytes,failed})=>{
      ms.sort((a,b)=>a-b)
      return {name,n:ms.length,failed,p50:pct(ms,.5),p95:pct(ms,.95),bytes:Math.round(bytes/ms.length)}
    }),errors}))
  }
  const saved = await db.query('SELECT request_id, reference FROM inquiries WHERE contact=$1',[key.slice(4)+'@example.invalid'])
  assert.equal(saved.rowCount,receipts.size)
  assert.equal(new Set(saved.rows.map(r=>r.request_id)).size,saved.rowCount)
  for(const r of saved.rows) assert.equal(receipts.get(r.request_id),r.reference)
  console.log('verified',saved.rowCount,'unique receipts including warmup')
  if(Object.keys(errors).length)process.exitCode=1
} finally {
  await db.query('DELETE FROM inquiries WHERE source_page=$1 OR contact=$2',['/'+key,key.slice(4)+'@example.invalid'])
  await db.end()
}
