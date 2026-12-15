import { randomUUID } from 'node:crypto'
import assert from 'node:assert/strict'
import pg from 'pg'
const env = process.env, base = env.NEXT_PUBLIC_SITE_URL
assert.match(base,/^http:\/\/127\.0\.0\.1:\d+$/)
assert.equal(new URL(env.DATABASE_URL).hostname,'127.0.0.1')
assert(env.BACKEND_VERIFY_RUN_ID && env.SEED_ADMIN_EMAIL === 'admin@verification.invalid')
const db = new pg.Client({connectionString:env.DATABASE_URL})
await db.connect()
const slug = 'aa-qa-' + randomUUID().slice(0,8)
const model = 'QA' + randomUUID().slice(0,7)
const title1 = '初版' + model, title2 = '修订版' + model
const get = (path,options={}) => fetch(base+path,{...options,signal:AbortSignal.timeout(20000),redirect:'error'})
const send = (method,body,headers={}) => ({method,body:JSON.stringify(body),headers:{...headers,'content-type':'application/json'}})
const checked = async (path,opts) => {
  const res = await get(path,opts)
  assert(res.ok,path + ' ' + res.status)
  return res.json()
}
let api,headers,parkedIds=[]
try {
  assert.equal((await db.query('SELECT run_id FROM backend_verify_identity')).rows[0].run_id,env.BACKEND_VERIFY_RUN_ID)
  const login = await checked('/api/users/login',send('POST',{email:env.SEED_ADMIN_EMAIL,password:env.SEED_ADMIN_PASSWORD}))
  headers={authorization:'JWT '+login.token}
  assert.equal((await get('/api/health?detail=1')).status,401)
  const pub = await checked('/api/health')
  assert.deepEqual(Object.keys(pub).sort(),['checks','latencyMs','status','timestamp','version'])
  const diag = ()=>checked('/api/health?detail=1',{headers})
  // verify-backend leaves a terminal retry fixture behind. Temporarily park it to verify the recovery event.
  const parked = await db.query("UPDATE inquiries SET notification_status='sent' WHERE notification_status='failed' AND notification_attempts=5 RETURNING id")
  parkedIds = parked.rows.map(r => r.id)
  const first = await diag()
  console.log('budget',first.budget, 'pools', first.runtime.pools)
  for(const name of ['db.all','cms.wait','inquiry.wait','cron.wait','catalog.cards','catalog.detail','request.inquiry','request.admin_inquiries']) console.log('METRIC',name,first.runtime.series[name]?.p95,first.runtime.series[name]?.count)
  assert(first.database.ok && first.runtime.series['cms.query'] && first.runtime.series['schedule.notifications']?.lastSuccess)
  assert(!JSON.stringify(first).includes('@'))
  await db.query(`INSERT INTO inquiries(reference,mode,contact,status,source_page,created_at,consent_at,intent,request_id,updated_at,notification_status,notification_attempts)
    VALUES ($1,'general','sample@example.invalid','new','/contact',now()-interval '1 hour',now(),'solution',$1,now(),'failed',5)`,[slug])
  assert((await diag()).runtime.incidents.includes('notifications_backlog'))
  await db.query('DELETE FROM inquiries WHERE request_id=$1',[slug])
  const restored = await diag()
  assert(!restored.runtime.incidents.includes('notifications_backlog'))
  console.log('PASS private/public diagnostics, backlog, schedule metrics')
  const product = {slug,model,title:title1,description:'隔离环境的食品安全检测仪产品介绍。',imagePath:'/images/efd-f-pro.webp',evidence:'隔离测试依据',category:'rapid-testing',applications:[{text:'学校食堂快检'}],sortOrder:1,_status:'draft'}
  const created = await checked('/api/products?draft=true',send('POST',product,headers))
  api='/api/products/'+created.doc.id
  const modify=(data,draft=false)=>checked(api+(draft?'?draft=true':''),send('PATCH',data,headers))
  const paths=['/','/products?q='+model,'/products/'+slug,'/en/products/'+slug,'/solutions/school-food-safety','/search?q='+model,'/compare?product='+slug,'/api/school-selector/catalog','/sitemap.xml']
  async function verify(step,expected) {
    const checks = await Promise.all(paths.map(async (path,i)=>{
      const res=await get(path)
      const html=await res.text()
      const present = i===8||i===7 ? html.includes(slug) : html.includes(title1) || html.includes(title2)
      if(i===0) assert(!html.includes(expected===title2?title1:title2))
      if(!expected) assert(!present, step+' stale '+path)
      else if(i!==0) {
        assert.equal(res.status,200,path)
        assert(present,step+' missing '+path)
        if(i!==7 && i!==8) assert(!html.includes(expected===title2?title1:title2),step+' draft leak '+path)
        if(i===2 || i===3 || i===5) assert(html.includes(expected),step+' wrong title '+path)
      }
      return res.status
    }))
    console.log('PASS',step, checks.join(','))
  }
  await verify('new',null)
  await modify({_status:'published'})
  await verify('published',title1)
  await verify('warm',title1)
  await modify({title:title2,_status:'draft'},true)
  await verify('draft',title1)
  await modify({_status:'published',title:title2})
  await verify('republished',title2)
  await modify({_status:'draft'})
  await verify('withdrawn',null)
  await verify('withdrawn-warm',null)
} finally {
  if(api)await get(api,{headers,method:'DELETE'})
  await db.query('DELETE FROM inquiries WHERE request_id=$1',[slug])
  if(parkedIds.length)await db.query("UPDATE inquiries SET notification_status='failed' WHERE id=ANY($1::int[])",[parkedIds])
  await db.end()
}
