import assert from 'node:assert/strict'
import { Client } from 'pg'

// Refuse to initialize Payload until the runner-created disposable database proves its identity.
const url = new URL(process.env.DATABASE_URL || '')
assert.equal(url.hostname, '127.0.0.1')
assert.equal(url.port, process.env.BACKEND_VERIFY_DB_PORT)
assert.ok(process.env.BACKEND_VERIFY_RUN_ID)
const guard = new Client({ connectionString: url.toString() })
await guard.connect()
assert.equal((await guard.query('SELECT run_id FROM backend_verify_identity')).rows[0]?.run_id, process.env.BACKEND_VERIFY_RUN_ID)
await guard.end()

const [{ getPayload }, { default: config }] = await Promise.all([import('payload'), import('../src/payload.config')])
const isolatedConfig = await config
const mediaConfig = isolatedConfig.collections.find(c => c.slug === 'media')
assert.ok(mediaConfig?.upload && process.env.BACKEND_VERIFY_MEDIA)
mediaConfig.upload.staticDir = process.env.BACKEND_VERIFY_MEDIA
const cms = await getPayload({ config: isolatedConfig })

const origin = process.env.NEXT_PUBLIC_SITE_URL!
assert.equal(new URL(origin).hostname, '127.0.0.1')
const {cardImageURL}=await import('../src/lib/content-image')
const {default:sharp}=await import('sharp')
const {readFile,realpath,mkdtemp}=await import('node:fs/promises')
try {
  const { docs:[user] }=await cms.find({collection:'users',where:{email:{equals:'admin@verification.invalid'}},limit:1})
  assert.equal(user?.role,'admin')
  const {token}=await cms.login({collection:'users',data:{email:user.email,password:process.env.SEED_ADMIN_PASSWORD!}})
  const headers={Authorization:'JWT '+token}
  const file=async (name:string)=>{
    const data=await readFile('public/images/'+name+'.webp')
    return {name:'qa-variant.webp',mimetype:'image/webp',size:data.length,data}
  }
  const upload = await cms.create({collection:'media', data:{alt:'临时图片测试',rights:'隔离环境回归测试'},file:await file('school-kitchen'),user,overrideAccess:false})
  const id=upload.id
  const first=cardImageURL(upload,origin)
  assert.ok(first && first.includes('?v='), 'expected a smaller versioned card')
  const original=origin+'/api/media/original/'+id
  assert.equal((await fetch(original)).status,401)
  const replacement=await file('school-oversight')
  const expected=Buffer.from(replacement.data)
  // Some Windows sandboxes reject realpath even in a disposable directory.
  // Also exercise replacement on a new volume without deleting any existing file.
  const uploadConfig = mediaConfig.upload
  assert.ok(uploadConfig.staticDir)
  try { await realpath(uploadConfig.staticDir) } catch (error) {
    if (process.platform!=='win32' || (error as NodeJS.ErrnoException).code!=='EPERM') throw error
    uploadConfig.staticDir=await mkdtemp(process.env.BACKEND_VERIFY_MEDIA+'-replacement-')
    console.warn('Windows realpath denied. Isolated replacement volume in use. Verify same-volume unlink on Linux.')
  }
  const updated=await cms.update({collection:'media',id,data:{alt:'临时替换图片'},file:replacement,user,overrideAccess:false})
  const second=cardImageURL(updated,origin)
  assert.ok(second && second!==first)
  const dims=await sharp(await readFile(uploadConfig.staticDir+'/'+updated.sizes!.card!.filename)).metadata()
  assert.equal(dims.width,720)
  assert.ok(dims.height!<=540)
  const response=await fetch(original,{headers})
  assert.equal(response.status,200)
  assert.equal(response.headers.get('cache-control'),'private, no-store')
  assert.ok(Buffer.from(await response.arrayBuffer()).equals(expected))
  const published=await cms.create({collection:'articles',user,overrideAccess:false,data:{
    title:'临时引用验收',slug:'isolated-media-variant-check',category:'technology',
    description:'临时引用回归测试',evidence:'仅供本地回归测试',image:id,
    publishedDate:'2026-10-15T00:00:00.000Z',_status:'published'
  }})
  assert.equal(published._status,'published')
  const previousFile=await readFile(uploadConfig.staticDir+'/'+updated.filename)
  await assert.rejects(cms.update({collection:'media',id,user,overrideAccess:false,data:{},file:await file('school-kitchen')}),/引用|使用/)
  assert.ok((await readFile(uploadConfig.staticDir+'/'+updated.filename)).equals(previousFile))
  await assert.rejects(cms.update({collection:'media',id,user,overrideAccess:false,data:{deletedAt:new Date().toISOString()}}),/引用|使用/)
  const current = await cms.findByID({collection:'media',id,depth:0})
  assert.ok(!current.deletedAt)
  await cms.delete({collection:'articles',id:published.id,user,overrideAccess:false})
  console.log('PASS resized upload, version change, private original, protected article reference')
} finally {await cms.destroy()}
