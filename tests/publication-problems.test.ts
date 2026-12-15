import assert from 'node:assert/strict'
import test from 'node:test'
import { assertPublication, publicationHint, publicationProblems, PublicationError } from '../src/lib/workflow'

const product = {
  collection: 'products',
  evidence: '产品规格书第 3 页',
  title: '痕量物质取证一体机',
  slug: 'fd-f-pro',
  model: 'FD-F-Pro',
  category: 'forensics',
  description: '集成分光与胶体金模块，用于现场快速筛查。',
  image: 12,
  imagePath: null,
}

test('完整产品与轮播通过发布校验', () => {
  assert.deepEqual(publicationProblems(product), [])
  assert.deepEqual(publicationProblems({ collection: 'home-highlights', title: '首页轮播', image: 3, evidence: '轮播授权资料' }), [])
  assert.deepEqual(publicationProblems({ collection: 'articles' }).map(p => p.path), ['title', 'description', 'evidence'])
})

test('产品缺字段时给出可定位的问题', () => {
  const problems = publicationProblems({
    collection: 'products',
    title: '  ',
    slug: '',
    category: '',
    description: '太短',
    image: null,
    imagePath: null,
  })
  assert.deepEqual(problems.map(item => item.path), ['title', 'slug', 'category', 'description', 'image', 'evidence'])
  assert.ok(problems.every(item => item.message.length > 8 && item.label.length > 0))
})

test('首页轮播要求标题与封面', () => {
  assert.deepEqual(publicationProblems({ collection: 'home-highlights', title: '', image: null }).map(item => item.path), ['title', 'image', 'evidence'])
})

test('发布断言区分权限与内容问题', () => {
  assert.throws(
    () => assertPublication({ ...product, status: 'published', role: 'editor' }),
    (error: unknown) => error instanceof PublicationError && error.status === 403,
  )
  assert.throws(
    () => assertPublication({ ...product, status: 'published', role: 'admin', category: '' }),
    (error: unknown) => error instanceof PublicationError && error.status === 400 && error.errors[0]?.path === 'category',
  )
  assert.doesNotThrow(() => assertPublication({ ...product, status: 'published', role: 'admin', model: '' }))
  assert.doesNotThrow(() => assertPublication({ ...product, status: 'published', role: 'admin' }))
  assert.doesNotThrow(() => assertPublication({ ...product, status: 'draft', role: 'editor' }))
})

test('发布提示对编辑与审核角色措辞不同', () => {
  const editorHint = publicationHint({ ...product, role: 'editor' })
  assert.match(editorHint, /草稿|审核/)
  const adminHint = publicationHint({ ...product, role: 'admin', category: '' })
  assert.match(adminHint, /分类/)
})
