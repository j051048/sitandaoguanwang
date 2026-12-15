import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { Client } from 'pg'

// Use only the disposable runner's ignored environment, never .env.local or ambient credentials.
const env = JSON.parse(await readFile(fileURLToPath(new URL('../.local/review-integration-env.json', import.meta.url)), 'utf8'))
const databaseURL = new URL(env.DATABASE_URL)
const siteURL = new URL(env.NEXT_PUBLIC_SITE_URL)
assert.equal(databaseURL.hostname, '127.0.0.1', 'Database must use the disposable loopback server')
assert.ok(['postgres:', 'postgresql:'].includes(databaseURL.protocol))
assert.match(String(env.BACKEND_VERIFY_DB_PORT), /^\d+$/)
assert.equal(databaseURL.port, String(env.BACKEND_VERIFY_DB_PORT))
assert.equal(databaseURL.pathname, '/zhz_website')
assert.match(String(env.BACKEND_VERIFY_RUN_ID || ''), /^[a-z0-9]+(?:-[a-z0-9]+)+$/)
assert.equal(siteURL.protocol, 'http:')
assert.equal(siteURL.hostname, '127.0.0.1', 'Website must use the disposable loopback server')
assert.ok(siteURL.port && Number(siteURL.port) > 0)
assert.equal(siteURL.username, '')
assert.equal(siteURL.password, '')
assert.equal(siteURL.pathname, '/')
assert.equal(siteURL.search, '')
assert.equal(siteURL.hash, '')
assert.match(String(env.SEED_ADMIN_EMAIL), /@verification\.invalid$/)
assert.ok(typeof env.SEED_ADMIN_PASSWORD === 'string' && env.SEED_ADMIN_PASSWORD.length > 0)
const guard = new Client({ connectionString: databaseURL.toString() })
try {
  await guard.connect()
  const identity = await guard.query('SELECT run_id FROM backend_verify_identity')
  assert.equal(identity.rowCount, 1)
  assert.equal(identity.rows[0]?.run_id, env.BACKEND_VERIFY_RUN_ID, 'Database identity must match this verification run')
} finally {
  await guard.end()
}

const origin = siteURL.origin
const nonce = randomUUID()
const slug = `verification-http-${nonce}`
const title = `Publication HTTP verification ${nonce}`
const description = `Disposable publication verification ${nonce}`
const bodyMarker = `Verified article body ${nonce}`
const articlePath = `/insights/${slug}`
const query = new URLSearchParams({ 'where[slug][equals]': slug, depth: '0' })
const articlesPath = `/api/articles?${query}`
let token
let articleID
async function request(path, { method = 'GET', data, authenticated = false, redirect = 'error' } = {}) {
  const headers = { ...(data === undefined ? {} : { 'Content-Type': 'application/json' }) }
  if (authenticated) {
    assert.ok(token, 'Authentication is required for this verification mutation')
    headers.Authorization = `JWT ${token}`
  }
  return fetch(`${origin}${path}`, { method, headers, body: data === undefined ? undefined : JSON.stringify(data), redirect, signal: AbortSignal.timeout(30_000) })
}
async function json(path, options) {
  const response = await request(path, options)
  assert.match(response.headers.get('content-type') || '', /application\/json/, 'CMS must return a JSON response')
  return { status: response.status, body: await response.json() }
}
async function publicArticles() {
  const response = await json(articlesPath)
  assert.equal(response.status, 200)
  assert.ok(Array.isArray(response.body.docs))
  return response.body
}
async function page(path) {
  const response = await request(path, { redirect: 'follow' })
  return { status: response.status, html: await response.text(), finalPath: new URL(response.url).pathname }
}

const login = await json('/api/users/login', { method: 'POST', data: { email: env.SEED_ADMIN_EMAIL, password: env.SEED_ADMIN_PASSWORD } })
assert.equal(login.status, 200, 'Disposable administrator login must succeed')
assert.equal(login.body.user?.role, 'admin')
assert.ok(typeof login.body.token === 'string' && login.body.token.length > 0)
token = login.body.token
try {
  const created = await json('/api/articles?draft=true', { method: 'POST', authenticated: true, data: {
    title, slug, description, evidence: 'Isolated HTTP fixture',
    _status: 'draft', sections: [{ heading: 'Verification content', text: bodyMarker }],
  } })
  assert.equal(created.status, 201, 'Creating an incomplete draft must succeed')
  articleID = created.body.doc?.id
  assert.ok(articleID, 'Created draft must include its identifier')
  assert.equal(created.body.doc._status, 'draft')
  assert.equal(created.body.doc.category, 'company', 'New articles should default to the company category')
  assert.ok(Number.isFinite(Date.parse(created.body.doc.publishedDate)), 'New articles should have a valid default date')
  assert.equal((await publicArticles()).totalDocs, 0)
  // The rebranded public site is static JSON and intentionally does not render CMS articles.
  const newsDuringDraft = await page('/news')
  assert.equal(newsDuringDraft.status, 200)
  assert.ok(!newsDuringDraft.html.includes(bodyMarker), 'Draft article body must not be visible on the static website')

  const invalidImage = await json(`/api/articles/${articleID}`, { method: 'PATCH', authenticated: true, data: { _status: 'published', imagePath: 'test.jpg' } })
  assert.equal(invalidImage.status, 400, 'Malformed imported image paths must be rejected before publication')
  assert.ok(invalidImage.body.errors.some(error => error.data?.errors?.some(field => field.path === 'imagePath' && field.message)), 'The image path field must receive its validation message')
  assert.doesNotMatch(JSON.stringify(invalidImage.body), /something went wrong|unknown error|unexpected error/i, 'Production error handling must preserve validation messages')
  assert.equal((await publicArticles()).totalDocs, 0)
  console.log('PASS REST draft creation, default article fields and production HTTP 400 image path validation')

  const published = await json(`/api/articles/${articleID}`, { method: 'PATCH', authenticated: true, data: { _status: 'published' } })
  assert.equal(published.status, 200, 'Direct publishing must succeed without review hurdles')
  assert.equal(published.body.doc?._status, 'published')
  const visible = await publicArticles()
  assert.equal(visible.totalDocs, 1)
  assert.equal(visible.docs[0]?.id, articleID)
  const newsAfterPublish = await page('/news')
  assert.equal(newsAfterPublish.status, 200)
  assert.ok(!newsAfterPublish.html.includes(bodyMarker), 'Static news page must stay decoupled from CMS articles')
  const retiredArticle = await page(articlePath)
  assert.equal(retiredArticle.status, 200)
  assert.equal(retiredArticle.finalPath, '/news', 'Retired article route must redirect to the static news list')
  assert.ok(!retiredArticle.html.includes(bodyMarker), 'Retired article route must not show CMS article content')
  console.log('PASS REST publication reaches the anonymous API while the static website stays independent')

  const withdrawn = await json(`/api/articles/${articleID}`, { method: 'PATCH', authenticated: true, data: { _status: 'draft' } })
  assert.equal(withdrawn.status, 200, 'Withdrawing the article must succeed')
  assert.equal(withdrawn.body.doc?._status, 'draft')
  assert.equal((await publicArticles()).totalDocs, 0)
  assert.ok(!(await page('/news')).html.includes(bodyMarker), 'Withdrawn article content must not reach the static website')
  assert.ok(!(await page(articlePath)).html.includes(bodyMarker), 'Withdrawn article content must not reappear through the retired route')
  console.log('PASS REST withdrawal removes anonymous API content and the static website stays clean')
} finally {
  // The unique slug also lets us clean up if a create response was interrupted before its ID was read.
  const remaining = await json(articlesPath, { authenticated: true })
  assert.equal(remaining.status, 200)
  assert.ok(Array.isArray(remaining.body.docs))
  for (const doc of remaining.body.docs) {
    assert.equal(doc.slug, slug, 'Cleanup is restricted to this verification slug')
    assert.equal(doc.title, title, 'Cleanup is restricted to this verification article')
    if (articleID !== undefined) assert.equal(doc.id, articleID)
    const deleted = await json(`/api/articles/${doc.id}`, { method: 'DELETE', authenticated: true })
    assert.equal(deleted.status, 200, 'Temporary verification article must be removed')
  }
  const cleaned = await json(articlesPath, { authenticated: true })
  assert.equal(cleaned.status, 200)
  assert.equal(cleaned.body.totalDocs, 0, 'No temporary verification article may remain')
  console.log('PASS temporary HTTP verification content removed')
}
