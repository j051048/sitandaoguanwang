import assert from 'node:assert/strict'
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { randomBytes, randomUUID } from 'node:crypto'
import { spawn } from 'node:child_process'
import { tmpdir } from 'node:os'
import { createServer as createHTTPServer } from 'node:http'
import net from 'node:net'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import EmbeddedPostgres from 'embedded-postgres'
import { WindowsPostgres } from './windows-postgres.mjs'
import { checkCmsSchema } from './check-cms-schema.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
process.chdir(root)
const runID = `${Date.now()}-${randomBytes(4).toString('hex')}`
const logs = path.join(root, '.local', 'backend-verification', runID)
mkdirSync(logs, { recursive: true })
const tempBase = path.resolve(process.env.BACKEND_VERIFY_TEMP_ROOT || tmpdir(), 'zhz-backend-verify')
assert.match(tempBase, /^[\x00-\x7F]+$/, 'Set BACKEND_VERIFY_TEMP_ROOT to an ASCII-only writable directory')
mkdirSync(tempBase, { recursive: true })
const temp = mkdtempSync(path.join(tempBase, 'run-'))
assert.ok(temp.startsWith(`${tempBase}${path.sep}`))
const password = randomBytes(24).toString('hex')
const payloadSecret = randomBytes(32).toString('hex')
const adminPassword = randomBytes(24).toString('base64url')
const cronSecret = randomBytes(24).toString('hex')
const secrets = [password, payloadSecret, adminPassword, cronSecret]
const redact = value => secrets.reduce((text, secret) => text.replaceAll(secret, '[redacted]'), String(value)).replace(/(secretKey\s*:\s*)-?\d+/g, '$1[redacted]')
const log = (name, message) => appendFileSync(path.join(logs, `${name}.log`), redact(message))
const report = message => { console.log(message); log('summary', `${message}\n`) }
const flags = name => path.join(root, '.local', `review-integration-${name}`)
for (const flag of ['build-ready', 'web-ready', 'http-complete', 'stop']) rmSync(flags(flag), { force: true })

async function availablePort(start) {
  for (let port = start; port < start + 100; port++) {
    const free = await new Promise(resolve => { const server = net.createServer(); server.once('error', () => resolve(false)); server.listen(port, '127.0.0.1', () => server.close(() => resolve(true))) })
    if (free) return port
  }
  throw new Error('No free loopback port')
}
const dbPort = await availablePort(56439)
const webPort = await availablePort(3398)
const webhookPort = await availablePort(57500)
let webhookMode = 'success'
const deliveries = []
const webhook = createHTTPServer((request, response) => {
  let body = ''
  request.on('data', chunk => { body += chunk })
  request.on('end', () => { deliveries.push({ key: request.headers['idempotency-key'], body: JSON.parse(body), mode: webhookMode }); response.writeHead(webhookMode === 'success' ? 200 : 503); response.end('{}') })
})
await new Promise(resolve => webhook.listen(webhookPort, '127.0.0.1', resolve))
const testEnv = { NODE_ENV: 'production', DATABASE_URL: `postgresql://postgres:${password}@127.0.0.1:${dbPort}/zhz_website`, PAYLOAD_SECRET: payloadSecret, NEXT_PUBLIC_SITE_URL: `http://127.0.0.1:${webPort}`, SITE_INDEXABLE: 'false', SEED_ADMIN_EMAIL: 'admin@verification.invalid', SEED_ADMIN_PASSWORD: adminPassword, BLOB_READ_WRITE_TOKEN: '', VERCEL: '', VERCEL_URL: '', INQUIRY_TRUSTED_PROXY_HEADER: 'x-verify-client-ip', INQUIRY_WEBHOOK_URL: `http://127.0.0.1:${webhookPort}/notify`, INQUIRY_WEBHOOK_TOKEN: '', CRON_SECRET: cronSecret, BACKEND_VERIFY_RUN_ID: runID, BACKEND_VERIFY_DB_PORT: String(dbPort) }
Object.assign(testEnv, { BACKEND_VERIFY_MEDIA: path.join(temp, 'media'), MEDIA_ORIGINALS_DIR: path.join(temp, 'originals'), OPS_ALERT_WEBHOOK: '', NEXT_PUBLIC_RUM:'0' })
const env = { ...process.env, ...testEnv }

const children = new Set()
function child(args, name, options = {}) {
  const processChild = spawn(process.execPath, args, { cwd: root, env, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'], ...options })
  children.add(processChild)
  processChild.stdout?.on('data', value => log(name, value))
  processChild.stderr?.on('data', value => log(name, value))
  processChild.on('exit', () => children.delete(processChild))
  return processChild
}
async function run(args, name) {
  const processChild = child(args, name)
  await new Promise((resolve, reject) => { processChild.on('error', reject); processChild.on('exit', code => code === 0 ? resolve() : reject(new Error(`${name} exited ${code}; see sanitized logs`))) })
}
class LoggedWindowsPostgres extends WindowsPostgres {
  async command(name, args) {
    await new Promise((resolve, reject) => {
      const proc = spawn(path.join(this.native, 'bin', `${name}.exe`), args, { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'], cwd: this.native })
      proc.stdout.on('data', value => log('postgres', value)); proc.stderr.on('data', value => log('postgres', value))
      proc.on('error', reject); proc.on('exit', code => code === 0 ? resolve() : reject(new Error(`Postgres ${name} failed (${code})`)))
    })
  }
}
const Database = process.platform === 'win32' ? LoggedWindowsPostgres : EmbeddedPostgres
const database = new Database({ databaseDir: path.join(temp, 'postgres'), user: 'postgres', password, port: dbPort, persistent: true, authMethod: 'scram-sha-256', initdbFlags: ['--locale=C', '--encoding=UTF8'], postgresFlags: ['-h', '127.0.0.1'], onLog: value => log('postgres', value), onError: value => log('postgres', value) })
let started = false
let stopped = false
let sql
async function cleanup() {
  if (stopped) return
  stopped = true
  for (const proc of children) { proc.kill(); await new Promise(resolve => { if (proc.exitCode !== null) resolve(); else { proc.once('exit', resolve); setTimeout(resolve, 5000) } }) }
  await sql?.end().catch(() => {})
  await new Promise(resolve => webhook.close(resolve))
  if (started) { await database.stop(); started = false }
  const pgLog = path.join(temp, 'postgres.log')
  if (existsSync(pgLog)) log('postgres-server', readFileSync(pgLog, 'utf8'))
  // Delete only the fresh, resolved run directory created above; never any configured DB path.
  assert.ok(path.resolve(temp).startsWith(`${path.resolve(tempBase)}${path.sep}`))
  rmSync(temp, { recursive: true, force: true })
  rmSync(flags('env.json'), { force: true })
  rmSync(flags('web-ready'), { force: true })
  report('Disposable services stopped and database removed; sanitized logs retained.')
}
process.on('SIGINT', () => cleanup().finally(() => process.exit(130)))
process.on('SIGTERM', () => cleanup().finally(() => process.exit(143)))
const delay = ms => new Promise(resolve => setTimeout(resolve, ms))
async function waitFor(predicate, message, timeout = 120_000) {
  const end = Date.now() + timeout
  while (Date.now() < end) { if (await predicate()) return; await delay(250) }
  throw new Error(`Timed out: ${message}`)
}

try {
  report('Creating a new isolated loopback database (existing .env.local is never loaded).')
  await database.initialise(); await database.start(); started = true
  const bootstrap = database.getPgClient(); await bootstrap.connect(); await bootstrap.query('CREATE DATABASE zhz_website'); await bootstrap.end()
  sql = database.getPgClient('zhz_website'); await sql.connect()
  await sql.query('CREATE TABLE backend_verify_identity (run_id text NOT NULL)')
  await sql.query('INSERT INTO backend_verify_identity VALUES ($1)', [runID])
  await run(['node_modules/payload/bin.js', 'migrate'], 'migration')
  await checkCmsSchema(sql)
  await sql.query('BEGIN')
  try {
    await sql.query('ALTER TABLE "_products_v" RENAME COLUMN version_review_fingerprint TO verify_missing_column')
    await assert.rejects(checkCmsSchema(sql), /_products_v\.version_review_fingerprint/)
  } finally {
    await sql.query('ROLLBACK')
  }
  assert.equal((await sql.query("SELECT COUNT(*)::int AS n FROM information_schema.tables WHERE table_schema='public' AND table_name IN ('products','solutions','users','inquiries')")).rows[0].n, 4)
  report('PASS production migration creates required tables in an empty database')
  await run(['node_modules/payload/bin.js', 'migrate'], 'migration-rerun')
  // Exercise the previous schema only inside the cluster just created above.
  const previous = '20261213_180000_cover_alt'
  const coverColumns = ['products','articles','solutions','cases'].flatMap(table =>
    ['cover_alt','cover_alt_en'].flatMap(column => [[table,column], ['_'+table+'_v','version_'+column]]))
  async function assertCoverColumns(expected) {
    for (const [table,column] of coverColumns) {
      const result = await sql.query("SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name=$1 AND column_name=$2",[table,column])
      assert.equal(result.rowCount,expected,table+'.'+column)
    }
  }
  await assertCoverColumns(1)
  assert.equal((await sql.query('SELECT run_id FROM backend_verify_identity')).rows[0].run_id,runID)
  await sql.query('BEGIN')
  try {
    assert.equal((await sql.query('DELETE FROM payload_migrations WHERE name=$1',[previous])).rowCount,1)
    for (const [table,column] of coverColumns) await sql.query('ALTER TABLE "' + table + '" DROP COLUMN "' + column + '"')
    await assertCoverColumns(0)
    await sql.query('COMMIT')
  } catch (error) { await sql.query('ROLLBACK'); throw error }
  await run(['node_modules/payload/bin.js', 'migrate'], 'migration-upgrade')
  await assertCoverColumns(1)
  await checkCmsSchema(sql)
  report('PASS simulated previous schema upgrade restores all 16 cover and version fields')
  await run(['--import', 'tsx', 'scripts/seed.ts'], 'seed')
  await run(['--import', 'tsx', 'scripts/verify-backend-cms.ts'], 'cms')
  report('PASS seed, authentication, CMS permissions and publish/withdraw checks')
  await run(['--import', 'tsx', 'scripts/verify-product-sync.ts'], 'parameter-sync')
  report('PASS parameter synchronization dry-run, restricted apply and repeat-run safety')
  if (process.argv.includes('--cms-only')) process.exitCode = 0
  else {
    writeFileSync(flags('env.json'), JSON.stringify(testEnv, null, 2), { mode: 0o600 })
    report(`READY isolated database for production build. Runtime environment saved in ignored .local/review-integration-env.json. Web port ${webPort}.`)
    if (process.argv.includes('--wait-for-build')) await waitFor(() => existsSync(flags('build-ready')), 'production build signal', 30 * 60_000)
    else if (!process.argv.includes('--existing-build')) await run(['node_modules/next/dist/bin/next', 'build', '--webpack'], 'build')
    const web = child(['node_modules/next/dist/bin/next', 'start', '--hostname', '127.0.0.1', '--port', String(webPort)], 'web')
    let webReady = false
    web.stdout.on('data', value => { if (String(value).includes('Ready in')) webReady = true })
    await waitFor(async () => {
      if (web.exitCode !== null) throw new Error('Isolated Next server failed to start; no HTTP mutations were attempted')
      if (webReady) return true
      try { return (await fetch(`${env.NEXT_PUBLIC_SITE_URL}/robots.txt`)).ok } catch { return false }
    }, 'our own Next process readiness')
    const origin = env.NEXT_PUBLIC_SITE_URL
    await waitFor(async () => { try { return (await fetch(`${origin}/robots.txt`)).ok } catch { return false } }, 'production HTTP server')
    writeFileSync(flags('web-ready'), origin)
    const login = await fetch(`${origin}/api/users/login`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: testEnv.SEED_ADMIN_EMAIL, password: adminPassword }),
    })
    assert.equal(login.status, 200)
    const { token } = await login.json()
    assert.ok(token, 'Expected a session for the isolated admin')
    for (const slug of ['articles', 'products', 'solutions', 'cases', 'resources', 'media']) {
      const route = `/admin/collections/${slug}`
      const response = await fetch(origin + route, { headers: { Cookie: `payload-token=${token}`, Authorization: `JWT ${token}` }, redirect: 'error' })
      assert.equal(response.status, 200)
      assert.ok((await response.text()).includes(`href="${route}/create"`), `Missing create action on ${route}`)
    }
    report('PASS all six daily content lists render an actionable admin page')
    const submit = async (input, ip = '192.0.2.1') => {
      const result = await fetch(`${origin}/api/inquiry`, { method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json', 'x-verify-client-ip': ip }, body: JSON.stringify(input) })
      return { status: result.status, body: await result.json() }
    }
    const input = () => ({ requestId: randomUUID(), name: 'Integration verification', contact: 'verification@example.invalid', organization: 'Disposable acceptance test', intent: 'product', subject: 'Verification only', message: 'This is an isolated automated verification inquiry.', sourcePage: '/products', consent: true, website: '' })
    const first = input()
    const created = await submit(first); assert.equal(created.status, 201)
    assert.equal((await submit(first, '192.0.2.99')).status, 200)
    assert.equal((await submit({ ...first, message: 'A different requirement under the same request identity.' })).status, 409)
    for (const [intent, subject, sourcePage] of [
      ['solution', '学校平台演示｜AI 阳光智慧食堂', '/solutions/school-food-safety'],
      ['solution', '现有设备接入评估｜校园食堂', '/solutions/school-food-safety'],
      ['product', 'FD-F1150｜校园食堂场景', '/products/efd-f1150'],
      ['product', 'FD-F1150', '/products/efd-f1150'],
    ]) {
      const sample = { ...input(), intent, subject, sourcePage }
      const result = await submit(sample)
      assert.equal(result.status, 201)
      assert.ok(result.body.reference)
      const stored = await sql.query('SELECT intent, subject, source_page FROM inquiries WHERE reference=$1', [result.body.reference])
      assert.deepEqual(stored.rows, [{ intent, subject, source_page: sourcePage }])
    }
    report('PASS demo, existing equipment, school model and general product inquiry receipts')
    assert.equal((await submit(input())).status, 429)
    assert.equal((await submit(input(), '192.0.2.2')).status, 201)
    const concurrent = input()
    assert.deepEqual((await Promise.all([submit(concurrent, '192.0.2.3'), submit(concurrent, '192.0.2.4')])).map(r => r.status).sort(), [200, 201])
    assert.equal((await submit(input(), '')).status, 503)
    report('PASS HTTP persistence, cross-IP idempotency, conflicting retry, independent quotas and missing trusted IP')
    await waitFor(async () => (await sql.query("SELECT COUNT(*)::int AS n FROM inquiries WHERE notification_status != 'sent'")).rows[0].n === 0, 'initial local webhook delivery')
    assert.ok(deliveries.every(item => item.key && item.body.reference === item.key))
    assert.equal(new Set(deliveries.map(item => item.key)).size, deliveries.length)
    webhookMode = 'failure'
    const failure = await submit(input(), '192.0.2.5'); assert.equal(failure.status, 201)
    await waitFor(async () => (await sql.query('SELECT notification_status FROM inquiries WHERE reference=$1', [failure.body.reference])).rows[0]?.notification_status === 'failed', 'failed notification state')
    await sql.query("UPDATE inquiries SET updated_at=NOW()-INTERVAL '3 minutes' WHERE reference=$1", [failure.body.reference])
    webhookMode = 'success'
    assert.equal((await fetch(`${origin}/api/cron/notifications`)).status, 401)
    const cronHeaders = { Authorization: `Bearer ${cronSecret}` }
    const retries = await Promise.all([fetch(`${origin}/api/cron/notifications`, { headers: cronHeaders }), fetch(`${origin}/api/cron/notifications`, { headers: cronHeaders })])
    assert.ok(retries.every(result => result.status === 200))
    const state = (await sql.query('SELECT notification_status,notification_attempts FROM inquiries WHERE reference=$1', [failure.body.reference])).rows[0]
    assert.equal(state.notification_status, 'sent'); assert.equal(Number(state.notification_attempts), 2)
    assert.equal(deliveries.filter(item => item.key === failure.body.reference && item.mode === 'success').length, 1)
    await sql.query("UPDATE inquiries SET notification_status='failed',notification_attempts=5,updated_at=NOW()-INTERVAL '3 minutes' WHERE reference=$1", [failure.body.reference])
    const before = deliveries.length
    assert.equal((await fetch(`${origin}/api/cron/notifications`, { headers: cronHeaders })).status, 200)
    assert.equal(deliveries.length, before)
    report('PASS local webhook success/failure/retry, stable idempotency header, concurrent cron and attempt ceiling')
    const { verifyReminders } = await import('./verify-inquiry-reminders.mjs')
    await verifyReminders({
      origin, token, cronHeaders, sql, deliveries, input, submit, waitFor, setMode: mode => { webhookMode = mode },
    })
    report('PASS webhook allowlists, invalid/done exclusions, concurrent reminders, rescheduling, cancellation, retry and 25-item backlog')
    await run(['scripts/verify-site-settings.mjs'], 'site-settings')
    report('PASS settings API invalidates public contact/footer/download caches; original values restored')
    await run(['scripts/verify-cms-publication-http.mjs'], 'cms-http')
    report('PASS production HTTP publication field errors, image paths, website visibility and withdrawal')
    if (process.argv.includes('--browser')) {
      Object.assign(env, {
        PLAYWRIGHT_BASE_URL: origin, PLAYWRIGHT_INQUIRY_MODE: 'database',
        SMOKE_BASE_URL: origin, SMOKE_EXPECT_INDEXABLE: 'false',
      })
      for (const [name,args] of [
        ['e2e',['node_modules/@playwright/test/cli.js','test']],
        ['release',['scripts/verify-release.mjs']],
        ['images',['scripts/verify-images.mjs', logs]],
        ['layout',['scripts/verify-layout.mjs', logs]],
        ['media-variants',['--import','tsx','scripts/verify-media-variants.ts']],
        ['p1',['--import','tsx','scripts/verify-p1.ts']],
      ]) {
        await run(args,name)
        report('PASS isolated browser verification: ' + name)
      }
    }
    writeFileSync(flags('http-complete'), JSON.stringify({ origin, logs, passed: true }))
    if (process.argv.includes('--hold')) { report('READY all backend checks passed; holding isolated services for browser verification.'); await waitFor(() => existsSync(flags('stop')), 'browser verification stop signal', 30 * 60_000) }
  }
} catch (error) {
  report(`FAIL ${redact(error instanceof Error ? error.stack : error)}`)
  process.exitCode = 1
} finally { await cleanup() }
process.exit(process.exitCode || 0)
