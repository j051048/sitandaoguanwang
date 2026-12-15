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

const [{ ValidationError, getPayload }, { default: config }] = await Promise.all([import('payload'), import('../src/payload.config')])
const isolatedConfig = await config
const mediaConfig = isolatedConfig.collections.find(c => c.slug === 'media')
assert.ok(mediaConfig?.upload && process.env.BACKEND_VERIFY_MEDIA)
mediaConfig.upload.staticDir = process.env.BACKEND_VERIFY_MEDIA
const cms = await getPayload({ config: isolatedConfig })
let mediaID: number | undefined

function fieldErrors(...paths: string[]) {
  return (error: unknown) => {
    assert.ok(error instanceof ValidationError, 'Publication prerequisites must produce a field validation error')
    assert.equal(error.status, 400)
    assert.equal(error.isPublic, true)
    assert.deepEqual(error.data.errors.map(field => field.path).sort(), [...paths].sort())
    assert.ok(error.data.errors.every(field => field.message.trim()), 'Each invalid field needs an actionable message')
    return true
  }
}

try {
  const login = await cms.login({ collection: 'users', data: { email: process.env.SEED_ADMIN_EMAIL!, password: process.env.SEED_ADMIN_PASSWORD! } })
  assert.ok(login.token)
  const admin = { ...login.user, collection: 'users' as const }
  const secondAdmin = { ...await cms.create({ collection: 'users', data: { name: 'Verification staff', email: 'staff@verification.invalid', password: process.env.SEED_ADMIN_PASSWORD! } as never }), collection: 'users' as const }
  assert.equal(secondAdmin.role, 'admin', 'New staff accounts should default to administrator role')
  const limited = { ...await cms.create({ collection: 'users', data: { name: 'Verification legacy editor', email: 'editor@verification.invalid', password: process.env.SEED_ADMIN_PASSWORD!, role: 'editor' } }), collection: 'users' as const }
  const unchanged = await cms.update({ collection: 'users', id: limited.id, user: limited, overrideAccess: false, data: { role: 'admin' } })
  assert.equal(unchanged.role, 'editor')
  await assert.rejects(cms.find({ collection: 'inquiries', overrideAccess: false }))

  const text = Buffer.from('Disposable verification file')
  const media = await cms.create({ collection: 'media', user: admin, overrideAccess: false, data: { alt: 'Verification file', rights: 'Internal rights record: verification only' }, file: { name: `verification-${process.env.BACKEND_VERIFY_RUN_ID}.txt`, data: text, size: text.length, mimetype: 'text/plain' } })
  mediaID = media.id
  const anonymousMedia = await cms.findByID({ collection: 'media', id: media.id, overrideAccess: false })
  assert.equal(anonymousMedia.rights, undefined)
  const staffMedia = await cms.findByID({ collection: 'media', id: media.id, user: secondAdmin, overrideAccess: false })
  assert.equal(staffMedia.rights, 'Internal rights record: verification only')
  console.log('PASS CMS authentication, default admin role, role protection, inquiry privacy, anonymous/staff media field permissions')

  const createNewsDraft = () => cms.create({
    collection: 'articles', user: secondAdmin, overrideAccess: false, draft: true,
    data: { title: '中文同名新闻', description: '自动生成网址测试', _status: 'draft' },
  })
  const beforeCreate = Date.now()
  const first = await createNewsDraft()
  const second = await createNewsDraft()
  assert.match(first.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  assert.notEqual(first.slug, second.slug)
  assert.equal(first.category, 'company')
  assert.ok(Date.parse(first.publishedDate) >= beforeCreate && Date.parse(first.publishedDate) <= Date.now())
  const renamed = await cms.update({ collection: 'articles', id: first.id, user: secondAdmin, overrideAccess: false, draft: true, data: { title: '更正后的标题', _status: 'draft' } })
  assert.equal(renamed.slug, first.slug)
  for (const doc of [first, second]) await cms.delete({ collection: 'articles', id: doc.id, user: admin, overrideAccess: false })
  console.log('PASS new article defaults, distinct automatic URLs and stable URL after title edit')

  for (const collection of ['products', 'solutions', 'cases', 'articles', 'resources'] as const) {
    const data = {
      title: `Verification ${collection}`,
      slug: `verification-${collection}`,
      description: 'Disposable verification content', evidence: 'Isolated acceptance fixture',
      ...(collection === 'products' ? { model: 'VERIFY', category: 'walk' as const, imagePath: '/spaq/media/859ab7684cc205.webp' } : {}),
      ...(collection === 'cases' ? { authorization: 'Internal verification only' } : {}),
      ...(collection === 'articles' ? { category: 'company' as const, publishedDate: '2026-10-15T00:00:00.000Z' } : {}),
    }
    const draft = await cms.create({ collection, user: secondAdmin, overrideAccess: false, data: { ...data, _status: 'draft' } })
    const publicContent = () => cms.find({ collection, overrideAccess: false, where: { slug: { equals: draft.slug } } })
    try {
      assert.equal((await publicContent()).totalDocs, 0)
      await assert.rejects(cms.update({ collection, id: draft.id, user: admin, overrideAccess: false, data: { image: media.id } }), (error: unknown) => {
        assert.ok(error instanceof ValidationError)
        assert.equal(error.status, 400)
        assert.ok(error.data.errors.some(field => field.path === 'image'), 'Text and PDF documents cannot be selected as cover images')
        return true
      })

      if (collection === 'products') {
        await assert.rejects(cms.create({
          collection,
          user: secondAdmin,
          overrideAccess: false,
          data: { ...data, title: 'Verification uncovered product', slug: 'verification-uncovered-product', _status: 'published', imagePath: null } as never,
        }), fieldErrors('image'))
        await assert.rejects(cms.update({ collection, id: draft.id, user: secondAdmin, overrideAccess: false, data: { _status: 'published', imagePath: null } }), fieldErrors('image'))
      }

      const published = await cms.update({ collection, id: draft.id, user: secondAdmin, overrideAccess: false, data: { _status: 'published' } })
      assert.equal(published._status, 'published')
      assert.equal((await publicContent()).docs[0]?.title, data.title)

      // Autosaving a new draft must leave the public version unchanged until published again.
      const draftTitle = `${data.title} edited draft`
      const savedDraft = await cms.update({ collection, id: draft.id, user: secondAdmin, overrideAccess: false, draft: true, autosave: true, data: { title: draftTitle, _status: 'draft' } })
      assert.equal(savedDraft.title, draftTitle)
      assert.equal(savedDraft._status, 'draft')
      const latestDraft = await cms.findByID({ collection, id: draft.id, user: secondAdmin, overrideAccess: false, draft: true })
      assert.equal(latestDraft.title, draftTitle)
      assert.equal((await publicContent()).docs[0]?.title, data.title)

      // Direct publish immediately replaces the public version, and unpublishing withdraws it.
      await cms.update({ collection, id: draft.id, user: secondAdmin, overrideAccess: false, data: { title: draftTitle, _status: 'published' } })
      assert.equal((await publicContent()).docs[0]?.title, draftTitle)
      await cms.update({ collection, id: draft.id, user: secondAdmin, overrideAccess: false, data: { _status: 'draft' } })
      assert.equal((await publicContent()).totalDocs, 0)
    } finally {
      await cms.delete({ collection, id: draft.id, user: admin, overrideAccess: false })
    }
  }
  console.log('PASS all 5 content collections: direct publish, product cover guard, draft isolation and withdrawal')

  for (const collection of ['products', 'solutions'] as const) {
    const published = await cms.find({ collection, limit: 200, overrideAccess: false, where: { _status: { equals: 'published' } } })
    assert.ok(published.totalDocs > 0)
    try {
      for (const doc of published.docs) await cms.update({ collection, id: doc.id, user: admin, overrideAccess: false, data: { _status: 'draft' } })
      assert.equal((await cms.find({ collection, overrideAccess: false })).totalDocs, 0)
    } finally {
      for (const doc of published.docs) await cms.update({ collection, id: doc.id, user: admin, overrideAccess: false, data: { _status: 'published' } })
    }
  }
  console.log('PASS draft/publish/withdraw boundaries and fully empty public collections; seed content restored')
} finally {
  // The parent removes the entire disposable media directory together with the DB.
  if (mediaID) {
    const fs = await import('node:fs/promises')
    const supported = await fs.realpath(process.env.BACKEND_VERIFY_MEDIA).catch(error => {
      if (process.platform !== 'win32' || error.code !== 'EPERM') throw error
      console.warn('SKIP media deletion: Windows denied realpath on the disposable upload directory')
      return null
    })
    if (supported) await cms.delete({ collection: 'media', id: mediaID })
  }
  await cms.destroy()
}
// Payload's CLI also exits explicitly after destroying its connection pool.
process.exit(0)
