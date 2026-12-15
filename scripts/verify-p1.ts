// Run after verify:backend --hold with the disposable environment only.
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { Pool } from 'pg'
import { analyticsOverview, closeAnalyticsPool } from '../src/lib/analytics-aggregate'
import { reminderBacklog } from '../src/lib/notification-queue'

const env = process.env
const base = env.NEXT_PUBLIC_SITE_URL || ''
assert.match(base, /^http:\/\/127\.0\.0\.1:\d+$/)
assert.equal(env.SEED_ADMIN_EMAIL, 'admin@verification.invalid')
assert.equal(new URL(env.DATABASE_URL!).hostname, '127.0.0.1')
assert(env.BACKEND_VERIFY_RUN_ID)
const pool = new Pool({ connectionString: env.DATABASE_URL, max: 1 })
const key = 'qa' + randomUUID().replaceAll('-', '').slice(0, 12)
const source = '/' + key
const contact = key + '@example.invalid'
const login = { email: env.SEED_ADMIN_EMAIL, password: env.SEED_ADMIN_PASSWORD }
const post = (body: object) => ({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })

const db = await pool.connect()
try {
  assert.equal((await db.query('SELECT run_id FROM backend_verify_identity')).rows[0].run_id, env.BACKEND_VERIFY_RUN_ID)
  const auth = await fetch(base + '/api/users/login', post(login))
  assert.equal(auth.status, 200)
  const headers = { Authorization: 'JWT ' + (await auth.json()).token }
  const countRum = async () => (await db.query('SELECT count(*) FROM rum_samples')).rows[0].count
  const before = await countRum()
  const sample = await fetch(base + '/api/rum', post({ metric: 'CLS', value: 0, route: '/products', device: 'mobile' }))
  assert.equal(sample.status, 403)
  assert.equal(await countRum(), before)
  console.log('PASS B06 disabled RUM rejects sample without writing')
  // Exercise the enabled handler in this test process only. The browser build remains opted out.
  const { POST } = await import('../src/app/api/rum/route')
  const { closeRumPool } = await import('../src/lib/rum-store')
  const flag = env.NEXT_PUBLIC_RUM
  try {
    env.NEXT_PUBLIC_RUM = '1'
    const request = () => new Request(base + '/api/rum',post({ metric:'CLS', value:0, route:'/products', device:'mobile' }))
    const optOut = request()
    optOut.headers.set('dnt','1')
    assert.equal((await POST(optOut)).status,403)
    assert.equal((await POST(request())).status,204)
    assert.equal(Number(await countRum()),Number(before)+1)
    console.log('PASS B06 enabled handler accepts zero CLS and respects DNT')
  } finally {
    if (flag === undefined) delete env.NEXT_PUBLIC_RUM
    else env.NEXT_PUBLIC_RUM = flag
    await closeRumPool()
  }

  await db.query(`INSERT INTO inquiries(reference,mode,contact,status,source_page,created_at,consent_at,intent,request_id,updated_at,notification_status)
    SELECT $1::text||n, 'general', CASE WHEN n=1 THEN upper($2::text) WHEN n=10000 THEN $2 ELSE $1||n||'@example.invalid' END,
    (CASE WHEN n<9998 THEN 'done' ELSE 'working' END)::enum_inquiries_status, $3, now(), now(),'solution',$1||n,now(),'sent'
    FROM generate_series(1,10000) n`, [key, contact, source])
  const list = async (query: string) => {
    const r = await fetch(base + '/api/admin/inquiries?q=' + key + query, { headers })
    assert.equal(r.status, 200)
    return r.json()
  }
  const working = await list('&tab=working&page=2')
  assert.deepEqual([working.page, working.totalDocs, working.totalPages, working.docs.length, working.counts.all], [1,3,1,3,10000])
  assert.equal(working.docs[0].duplicateCount, 1)
  assert(!('message' in working.docs[0]) && !('contact' in working.docs[0]))
  const last = await list('&page=500')
  assert.equal(last.docs.length, 20)
  assert.equal(last.docs[19].duplicateCount, 1)
  assert.equal((await list('&tab=new')).totalDocs, 0)
  console.log('PASS C01 10000 records, working 3/1 page, empty tab, page 500, cross-page mixed-case contact')

  const backlog = () => reminderBacklog(db)
  const original = await backlog()
  assert.deepEqual(original, {pending:0, exhausted:0, oldestMinutes:null})
  assert(env.CRON_SECRET)
  const cronHeaders = {Authorization:'Bearer '+env.CRON_SECRET}
  const tick = await fetch(base+'/api/cron/follow-ups',{headers:cronHeaders})
  assert.deepEqual((await tick.json()).backlog,original)
  await db.query(`UPDATE inquiries SET follow_up_at=now()-interval '2 hours', reminder_sent_at=now(), reminder_attempts=5 WHERE source_page=$1 AND status='working'`,[source])
  assert.deepEqual(await backlog(), original)
  await db.query(`UPDATE inquiries SET reminder_sent_at=NULL WHERE reference=$1`, [key+'10000'])
  assert.equal((await backlog()).exhausted, original.exhausted+1)
  await db.query('UPDATE inquiries SET reminder_attempts=0 WHERE reference=$1',[key+'10000'])
  assert.equal((await backlog()).pending, original.pending+1)
  console.log('PASS A02 sent, exhausted and pending counts')

  await db.query('DELETE FROM inquiries WHERE source_page=$1',[source])
  await db.query(`INSERT INTO inquiries(reference,mode,contact,status,source_page,created_at,consent_at,intent,request_id,updated_at,notification_status)
    SELECT $1::text||n,'general',$1||n||'@example.invalid','done',$2,now()-n*interval '1 day',now(),'solution',$1||n,now(),'sent'
    FROM generate_series(0,12) n`, [key, source])
  const { rows: [counts] } = await db.query(`SELECT count(*) FILTER (WHERE to_char(created_at AT TIME ZONE 'Asia/Shanghai','YYYY-MM')=to_char(now() AT TIME ZONE 'Asia/Shanghai','YYYY-MM'))::int AS month,
    count(*) FILTER (WHERE (created_at AT TIME ZONE 'Asia/Shanghai')::date=(now() AT TIME ZONE 'Asia/Shanghai')::date)::int AS today FROM inquiries WHERE source_page=$1`,[source])
  for (const days of [7,30,90] as const) {
    const result = await analyticsOverview({ days, sourcePage: source, mode:'general' })
    assert.deepEqual([result.thisMonth,result.today,result.total],[counts.month,counts.today,Math.min(days,13)])
    console.log('PASS D06', days, result.total, result.thisMonth, result.today)
  }
  const product = { title:'验收软件', slug:key, category:'in-situ', productKind:'software', model:'',
    description:'用于测试软件平台无型号发布与审核流程', imagePath:'/spaq/media/859ab7684cc205.webp', evidence:'隔离验收资料', _status:'published' }
  async function create(data: object) {
    const options = post(data)
    return fetch(base+'/api/products', { ...options, headers:{ ...options.headers, ...headers } })
  }
  // Products may publish without a registered model on both hardware and software records.
  assert.equal((await create({ ...product, slug:key+'hw', productKind:'hardware', category:'food-safety' })).status,201)
  const published = await create(product)
  assert.equal(published.status,201)
  const live = (await published.json()).doc
  assert.equal(live._status, 'published')
  if (env.SCHEDULED_PUBLISH_ENABLED === 'true') {
    const patch = async (data:object) => {
      const r = await fetch(base+'/api/products/'+live.id+'?draft=true&depth=0', {
        method:'PATCH', headers:{...headers,'Content-Type':'application/json'}, body:JSON.stringify(data),
      })
      assert.equal(r.status,200)
      return (await r.json()).doc
    }
    await patch({ title: '软件复验新版本' })
    const pending = await patch({ reviewStatus:'pending' })
    assert.equal(pending.reviewStatus,'pending')
    const review = post({ collection:'products', id:live.id, updatedAt:pending.updatedAt, fingerprint:pending.reviewFingerprint, action:'approve' })
    const approved = await fetch(base+'/api/review',{...review, headers:{...review.headers,...headers}})
    assert.equal(approved.status,200)
    await patch({publishAt:'2025-01-01T12:00:00.000Z'})
    const tick = await fetch(base+'/api/cron/publish',{headers:cronHeaders})
    assert((await tick.json()).published.some((row:{id:number})=>row.id===live.id))
    console.log('PASS D02 software review and scheduled publishing')
  }
  console.log('PASS D02 blank model allowed on hardware and software')
} finally {
  await closeAnalyticsPool()
  db.release()
  await pool.end()
}
