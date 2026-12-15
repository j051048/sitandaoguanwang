import assert from 'node:assert/strict'
import { Client } from 'pg'

// This verifier is restricted to the cluster created by verify-backend.mjs.
const db = new URL(process.env.DATABASE_URL || '')
const origin = process.env.NEXT_PUBLIC_SITE_URL
assert.equal(db.hostname, '127.0.0.1')
assert.equal(db.port, process.env.BACKEND_VERIFY_DB_PORT)
assert.equal(new URL(origin).hostname, '127.0.0.1')
const guard = new Client({ connectionString: db.toString() })
await guard.connect()
try { assert.equal((await guard.query('SELECT run_id FROM backend_verify_identity')).rows[0]?.run_id, process.env.BACKEND_VERIFY_RUN_ID) } finally { await guard.end() }

const login = await fetch(`${origin}/api/users/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: process.env.SEED_ADMIN_EMAIL, password: process.env.SEED_ADMIN_PASSWORD }) })
assert.equal(login.status, 200)
const { token } = await login.json()
assert.ok(token)
const originalResponse = await fetch(`${origin}/api/globals/site-settings`)
assert.equal(originalResponse.status, 200)
const original = await originalResponse.json()
const keys = ['companyName', 'phone', 'email', 'address', 'labAddress', 'icp', 'securityRegistration']
const saved = Object.fromEntries(keys.map(key => [key, original[key] || '']))
const phone = '0592-5550123'
const email = 'verification-contact@example.invalid'
const save = async data => {
  const result = await fetch(`${origin}/api/globals/site-settings`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `JWT ${token}` }, body: JSON.stringify(data) })
  assert.equal(result.status, 200, 'Authenticated settings update must succeed')
}
async function readSettings() {
  const result = await fetch(`${origin}/api/globals/site-settings`)
  assert.equal(result.status, 200, 'Settings must remain readable through the CMS API')
  return result.json()
}
async function checkStaticPublicSite() {
  // The rebranded public site is intentionally data-driven from src/data/spaq
  // and must not read or cache the legacy CMS site-settings global.
  for (const path of ['/', '/contact', '/products/422']) {
    const result = await fetch(`${origin}${path}`)
    assert.equal(result.status, 200, path)
    const body = await result.text()
    const footer = body.match(/<footer\b[^>]*>([\s\S]*?)<\/footer>/)?.[1]
    assert.ok(footer, `${path} should contain the static public footer`)
    assert.ok(footer.includes('厦门斯坦道科学仪器股份有限公司'), `${path} must render the static company name`)
    assert.ok(footer.includes('400-855-8955'), `${path} must render the static hotline`)
    assert.ok(footer.includes('18655409318'), `${path} must render the static sales phone`)
    assert.ok(!footer.includes(phone), `${path} must not pick up the temporary CMS phone`)
    assert.ok(!footer.includes(email), `${path} must not pick up the temporary CMS email`)
  }
}
try {
  await checkStaticPublicSite()
  await save({ ...saved, phone, email })
  const persisted = await readSettings()
  assert.equal(persisted.phone, phone, 'Updated phone must be persisted in the CMS')
  assert.equal(persisted.email, email, 'Updated email must be persisted in the CMS')
  await checkStaticPublicSite()
  console.log('PASS authenticated site settings persist in CMS API while the static public footer stays independent')
} finally {
  await save(saved)
  const restored = await readSettings()
  assert.equal(restored.phone, saved.phone, 'Original phone must be restored')
  assert.equal(restored.email, saved.email, 'Original email must be restored')
  await checkStaticPublicSite()
  console.log('PASS original site settings restored and static public footer verified')
}
