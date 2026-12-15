import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { Client } from 'pg'
import productSeeds from '../src/data/products.json'
import extraction from '../docs/sources/parameter-extraction-2026-09-28.json'

const source = new URL(process.env.DATABASE_URL || '')
assert.equal(source.hostname, '127.0.0.1')
assert.equal(source.port, process.env.BACKEND_VERIFY_DB_PORT)
assert.ok(process.env.BACKEND_VERIFY_RUN_ID)
const connection = new Client({ connectionString: source.toString() })
await connection.connect()
assert.equal((await connection.query('SELECT run_id FROM backend_verify_identity')).rows[0]?.run_id, process.env.BACKEND_VERIFY_RUN_ID)
const database = `verify_parameters_${randomBytes(8).toString('hex')}`
assert.match(database, /^verify_parameters_[a-f0-9]+$/)
await connection.query(`CREATE DATABASE "${database}"`)
const isolated = new URL(source)
isolated.pathname = `/${database}`
process.env.DATABASE_URL = isolated.toString()
process.env.PRODUCT_SYNC_ADMIN_EMAIL = process.env.SEED_ADMIN_EMAIL
process.env.PRODUCT_SYNC_ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD
const env: NodeJS.ProcessEnv = { ...process.env, NODE_ENV: 'production', BLOB_READ_WRITE_TOKEN: '' }
const redact = (text: string) => {
  let result = text
  for (const secret of [source.password, process.env.PAYLOAD_SECRET, process.env.SEED_ADMIN_PASSWORD]) if (secret) result = result.replaceAll(secret, '[redacted]')
  return result
}
async function run(args: string[]) {
  await new Promise<void>((resolve, reject) => {
    const child = spawn(process.execPath, args, { env, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] })
    child.stdout.on('data', chunk => process.stdout.write(redact(String(chunk))))
    child.stderr.on('data', chunk => process.stderr.write(redact(String(chunk))))
    const timeout = setTimeout(() => { child.kill(); reject(new Error('Parameter verification child did not terminate within 90 seconds')) }, 90_000)
    child.on('error', reject)
    child.on('exit', code => { clearTimeout(timeout); code === 0 ? resolve() : reject(new Error(`Verification child exited ${code}`)) })
  })
}
let cms: import('payload').Payload | undefined
try {
  await run(['node_modules/payload/bin.js', 'migrate'])
  await run(['--import', 'tsx', 'scripts/seed.ts'])
  const [{ getPayload }, { default: config }] = await Promise.all([import('payload'), import('../src/payload.config')])
  cms = await getPayload({ config })
  const { user } = await cms.login({ collection: 'users', data: { email: process.env.SEED_ADMIN_EMAIL!, password: process.env.SEED_ADMIN_PASSWORD! } })
  const chosen = extraction.products[0]
  const sourceProduct = productSeeds.find(product => product.slug === chosen.slug)!
  const target = (await cms.find({ collection: 'products', where: { slug: { equals: chosen.slug } }, limit: 1 })).docs[0]
  // Prepare an empty draft without touching the public product version.
  await cms.update({ collection: 'products', id: target.id, user, overrideAccess: false, draft: true, data: { parameters: [], _status: 'draft' } })
  const products = async () => (await cms!.find({ collection: 'products', limit: 200, depth: 0, draft: true, sort: 'slug' })).docs
  const before = await products()
  await run(['--import', 'tsx', 'scripts/sync-product-parameters.ts'])
  assert.deepEqual(await products(), before)
  console.log('PASS parameter synchronization dry-run leaves every product unchanged')
  await run(['--import', 'tsx', 'scripts/sync-product-parameters.ts', '--apply'])
  const after = await products()
  for (let index = 0; index < before.length; index++) {
    if (before[index].id !== target.id) assert.deepEqual(after[index], before[index])
    else {
      const { parameters: oldParameters, updatedAt: oldUpdated, ...oldContent } = before[index]
      const { parameters, updatedAt, ...newContent } = after[index]
      assert.deepEqual(newContent, oldContent)
      assert.deepEqual(parameters?.map(({ label, value }) => ({ label, value })), sourceProduct.parameters)
      assert.ok(oldParameters?.length === 0 && updatedAt >= oldUpdated)
    }
  }
  await run(['--import', 'tsx', 'scripts/sync-product-parameters.ts', '--apply'])
  assert.deepEqual(await products(), after)
  console.log('PASS apply fills exactly one eligible empty product, preserves other fields and is idempotent')
} finally {
  await cms?.destroy()
  await connection.end()
  // The owning runner removes the entire disposable cluster after this process
  // exits. FORCE-dropping here can emit fatal errors on Payload's background pool.
}
// Let Windows close pending libuv handles after the database clients shut down.
process.exitCode = 0
