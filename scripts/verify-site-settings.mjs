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
async function check(path, expectedPhone, expectedEmail, html = true) {
  const result = await fetch(`${origin}${path}`)
  assert.equal(result.status, 200, path)
  const body = await result.text()
  const footer = html ? body.match(/<footer\b[^>]*>([\s\S]*?)<\/footer>/)?.[1] : body
  assert.ok(footer, `${path} should contain expected public content`)
  assert.ok(footer.includes(expectedPhone), `${path} must immediately use the updated phone`)
  assert.ok(footer.includes(expectedEmail), `${path} must immediately use the updated email`)
  if (html && expectedPhone === phone) {
    assert.ok(!body.includes(`href="tel:${saved.phone}"`), `${path} must not retain an old phone link`)
    assert.ok(!body.includes(`href="mailto:${saved.email}"`), `${path} must not retain an old email link`)
  }
}
try {
  // Warm all caches before changing settings, so the check exercises invalidation.
  for (const route of ['/', '/contact', '/en/contact', '/products/efd-f1560', '/en/products/efd-f1560']) await fetch(`${origin}${route}`).then(response => response.text())
  await save({ ...saved, phone, email })
  await Promise.all([
    check('/', phone, email), check('/contact', phone, email), check('/en/contact', phone, email),
    check('/products/efd-f1560', phone, email), check('/en/products/efd-f1560', phone, email),
  ])
  console.log('PASS authenticated site settings immediately update cached Chinese/English contact, product pages and footer')
} finally {
  await save(saved)
  await check('/contact', saved.phone, saved.email)
  await check('/products/efd-f1560', saved.phone, saved.email)
  console.log('PASS original site settings restored and publicly verified')
}
