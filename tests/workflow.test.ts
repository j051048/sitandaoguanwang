import assert from 'node:assert/strict'
import test from 'node:test'
import { assertPublication, canPublish, PublicationError, publicationHint, publicationProblems } from '../src/lib/workflow'

test('products no longer require a model before publication', () => {
  const missingModel = publicationProblems({
    collection: 'products',
    title: '痕量物质取证一体机',
    slug: 'efd-f-pro',
    category: 'forensics',
    description: '集成分光与胶体金模块，用于现场快速筛查。',
    image: 12,
    evidence: '产品规格书第 3 页',
  })
  assert.deepEqual(missingModel, [])
})

test('only reviewers and admins can publish; editors must submit for review', () => {
  for (const role of ['admin', 'reviewer']) assert.equal(canPublish(role), true)
  assert.equal(canPublish('editor'), false)
  assert.throws(
    () => assertPublication({ role: 'editor', status: 'published', collection: 'articles' }),
    (error: unknown) => error instanceof PublicationError && error.status === 403,
  )
  for (const role of ['', null, undefined]) {
    assert.equal(canPublish(role), false)
    assert.throws(
      () => assertPublication({ role, status: 'published', collection: 'articles' }),
      (error: unknown) => error instanceof PublicationError && error.status === 403,
    )
  }
})

test('drafts can be saved without blocking even before a product cover is uploaded', () => {
  assert.doesNotThrow(() => assertPublication({ role: 'admin', status: 'draft', collection: 'products' }))
  assert.doesNotThrow(() => assertPublication({ role: 'admin', status: 'published', collection: 'articles', title: '标题', description: '测试简介', evidence: '测试资料' }))
})

const completeProduct = {
  collection: 'products',
  evidence: '产品规格书第 3 页',
  title: '痕量物质取证一体机',
  slug: 'efd-f-pro',
  model: 'FD-F-Pro',
  category: 'forensics',
  description: '集成分光与胶体金模块，用于现场快速筛查。',
}

test('publicationHint points at missing product fields before a missing cover', () => {
  assert.match(publicationHint({ role: 'admin', collection: 'articles' }), /来源/)
  assert.match(publicationHint({ role: 'admin', collection: 'products' }), /请填写产品标题/)
  assert.match(publicationHint({ role: 'admin', ...completeProduct }), /封面/)
  assert.equal(publicationHint({ role: 'admin', ...completeProduct, image: 12 }), '')
})

test('products require the public fields and a cover image before publication', () => {
  const missing = publicationProblems({ collection: 'products' })
  assert.deepEqual(missing.map(item => item.path), ['title', 'slug', 'category', 'description', 'image', 'evidence'])
  assert.throws(
    () => assertPublication({ role: 'admin', status: 'published', collection: 'products' }),
    (error: unknown) => error instanceof PublicationError && error.status === 400 && error.errors[0]?.path === 'title',
  )
  assert.deepEqual(publicationProblems({ ...completeProduct }).map(item => item.path), ['image'])
  assert.throws(
    () => assertPublication({ role: 'admin', status: 'published', ...completeProduct }),
    (error: unknown) => error instanceof PublicationError && error.status === 400 && error.errors[0]?.path === 'image',
  )
  assert.doesNotThrow(() => assertPublication({ role: 'admin', status: 'published', ...completeProduct, imagePath: '/spaq/media/efd-f-pro.webp' }))
  assert.deepEqual(publicationProblems({ collection: 'articles' }).map(p => p.path), ['title', 'description', 'evidence'])
})
