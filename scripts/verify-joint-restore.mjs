import assert from 'node:assert/strict'
import { spawn, spawnSync } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import pg from 'pg'
import { setTimeout as wait } from 'node:timers/promises'
import { once } from 'node:events'

const env = process.env
const source = new URL(env.DATABASE_URL)
assert.ok(env.BACKEND_VERIFY_RUN_ID && source.hostname === '127.0.0.1' &&
  env.SEED_ADMIN_EMAIL === 'admin@verification.invalid' && source.pathname === '/zhz_website')
const db = new pg.Client({ connectionString: source.href })
const target = new URL(source)
const name = 'drill_' + randomBytes(6).toString('hex')
target.pathname = '/' + name
const root = fs.mkdtempSync(path.resolve('.local/joint-drill-'))
const secret = randomBytes(32).toString('hex')
const dir = (s) => path.join(root, s)
function run(args, ok = true, pass = secret) {
  const result = spawnSync(process.execPath, ['--import', 'tsx', 'scripts/backup-bundle.ts', ...args], {
    windowsHide: true, encoding: 'utf8', env: { ...env, BACKUP_PASSPHRASE: pass, INQUIRY_WEBHOOK_URL: '', CRON_SECRET: '', SCHEDULED_PUBLISH_ENABLED: 'false' },
  })
  if ((result.status === 0) !== ok) throw Error(args[0] + ' unexpected status ' + result.status + ' ' + result.stderr.replace(/postgres(ql)?:\S+/g, '[database]').slice(-380))
  return result.stdout
}
await db.connect()
try {
  await db.query('CREATE DATABASE ' + name)
  for (const d of ['media','originals','copy']) fs.mkdirSync(dir(d))
  const rows = (await db.query('SELECT filename, sizes_card_filename, original_path FROM media')).rows
  for (const row of rows) {
    for (const f of [row.filename, row.sizes_card_filename]) if (f) {
      assert.equal(path.basename(f), f)
      if (f === 'verification-' + env.BACKEND_VERIFY_RUN_ID + '.txt') {
        // verify-backend-cms uses a separate temporary upload root. Reuse its unchanged archived text fixture.
        assert.match(row.original_path, /^[a-f0-9]{2}\/[a-f0-9]{64}\.bin$/)
        fs.copyFileSync(path.join(env.MEDIA_ORIGINALS_DIR, row.original_path), dir('media/' + f))
      } else fs.copyFileSync(path.resolve('media', f), dir('media/' + f))
    }
    if (row.original_path) {
      assert.ok(!row.original_path.includes('..'))
      const dest = dir('originals/' + row.original_path)
      fs.mkdirSync(path.dirname(dest), { recursive: true })
      fs.copyFileSync(path.join(env.MEDIA_ORIGINALS_DIR, row.original_path), dest)
    }
  }
  for (const f of ['media/sample.png','media/sample-card.png','originals/sample.png']) fs.copyFileSync('public/images/school-sample-cabinet.png', dir(f))
  const create = ['create','--out=' + dir('out'),'--media-dir=' + dir('media'),'--originals-dir=' + dir('originals')]
  run([...create.slice(0, 2), '--media-dir=' + dir('missing'), create[3]], false)
  run(create)
  const file = fs.readdirSync(dir('out')).find(f => f.endsWith('.zhzbak'))
  const copy = dir('copy/' + file)
  fs.copyFileSync(dir('out/' + file), copy)
  run(['inspect','--file=' + copy], false, secret + 'x')
  const damaged = fs.readFileSync(copy)
  damaged[damaged.length - 1] ^= 1
  fs.writeFileSync(dir('bad'), damaged)
  run(['inspect','--file=' + dir('bad')], false)
  run(['create','--out=' + dir('bad')], false)
  run(['prune','--out=' + dir('out'),'--keep=0'], false)
  fs.writeFileSync(dir('out/zhz-bundle-20000101-000000.zhzbak'), 'old')
  run(['prune','--out=' + dir('out'),'--keep=1'])
  assert.deepEqual(fs.readdirSync(dir('out')).filter(f => f.endsWith('.zhzbak')), [file])
  const start = Date.now()
  const restore = ['restore','--yes','--file=' + copy,'--target-db=' + target.href,'--media-dir=' + dir('restored-media'),'--originals-dir=' + dir('restored-originals')]
  const report = JSON.parse(run(restore))
  assert.ok(report.ok)
  for (const f of ['media/sample.png','media/sample-card.png','originals/sample.png']) assert.deepEqual(fs.readFileSync(dir(f)), fs.readFileSync(dir('restored-' + f)))
  console.log('RESTORE PASS', report.manifestCreatedAt, Date.now() - start, 'ms', Object.keys(report.report.counts).length, 'tables', rows.length, 'media rows')
  for (const table of ['users','inquiries','_products_v','_articles_v','_cases_v','_solutions_v']) assert.ok(report.report.counts[table] > 0, table)
  // This media was trashed by verify-backend-cms. Untrash it only in the disposable restored copy.
  const restored = new pg.Client({ connectionString: target.href })
  await restored.connect()
  let fixture
  try {
    fixture = (await restored.query('UPDATE media SET deleted_at = NULL WHERE filename = $1 RETURNING id, original_path', ['verification-' + env.BACKEND_VERIFY_RUN_ID + '.txt'])).rows[0]
    assert.ok(fixture)
  } finally { await restored.end() }
  const web = spawn(process.execPath, ['node_modules/next/dist/bin/next','start','--hostname','127.0.0.1','--port','0'], {
    windowsHide: true, stdio: ['ignore','pipe','ignore'], env: { ...env, DATABASE_URL: target.href,
      MEDIA_ORIGINALS_DIR: dir('restored-originals'), INQUIRY_WEBHOOK_URL: '', INQUIRY_WEBHOOK_TOKEN: '',
      CRON_SECRET: '', SCHEDULED_PUBLISH_ENABLED: 'false', ZHZ_VERIFY_BUILD: '1' },
  })
  const done = once(web, 'exit')
  try {
    let log = ''
    web.stdout.on('data', buf => { log += String(buf) })
    for (let n = 0; n < 100 && !log.includes('Ready') && web.exitCode === null; n++) await wait(100)
    const base = log.match(/http:\/\/127\.0\.0\.1:\d+/)?.[0]
    assert.ok(base && base !== env.NEXT_PUBLIC_SITE_URL, 'isolated web port')
    const response = await fetch(base + '/api/users/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: env.SEED_ADMIN_EMAIL, password: env.SEED_ADMIN_PASSWORD }) })
    assert.equal(response.status, 200, 'login')
    const headers = { Authorization: 'JWT ' + (await response.json()).token }
    const original = base + '/api/media/original/' + fixture.id
    assert.equal((await fetch(original)).status, 401)
    const download = await fetch(original, { headers })
    assert.equal(download.status, 200, 'original')
    assert.deepEqual(Buffer.from(await download.arrayBuffer()), fs.readFileSync(dir('restored-originals/' + fixture.original_path)))
    const get = async route => {
      const res = await fetch(base + route, { headers })
      assert.ok(res.ok, route)
      return res.json()
    }
    assert.equal((await get('/api/inquiries?limit=1')).totalDocs, report.report.counts.inquiries)
    const product = (await get('/api/products?limit=1')).docs[0]
    assert.ok((await get('/api/admin/versions?collection=products&id=' + product.id)).versions.length)
    assert.equal((await fetch(base + '/images/school-sample-cabinet.png')).status, 200)
    console.log('PASS restored login, inquiries, product history, public image and original access')
  } finally {
    if (web.exitCode === null) web.kill()
    await done
  }
  run([...restore.slice(0,4),'--media-dir=' + dir('second'),'--originals-dir=' + dir('third')], false)
  console.log('PASS wrong key, corruption, storage failure, retention boundary, nonempty database')
} finally {
  await db.query('DROP DATABASE IF EXISTS ' + name)
  await db.end()
  fs.rmSync(root, { recursive: true, force: true })
}
