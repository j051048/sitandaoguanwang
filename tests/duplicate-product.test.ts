import assert from 'node:assert/strict'
import test from 'node:test'
import { duplicateProductData, duplicateSlugCandidate, DUPLICATE_PRODUCT_RESET } from '../src/lib/duplicate-product'

const source = {
  id: 7,
  title: '痕量物质取证一体机',
  slug: 'fd-f-pro',
  model: 'FD-F-Pro',
  category: 'forensics',
  description: '集成多种检测模块。',
  image: 12,
  imagePath: '/media/product-photos/fd-f-pro.jpg',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-02-01T00:00:00.000Z',
  _status: 'published',
  reviewStatus: 'approved',
  reviewNote: '通过',
  reviewFingerprint: 'abc123',
  reviewedAt: '2026-02-01T00:00:00.000Z',
  submittedAt: '2026-01-31T00:00:00.000Z',
  publishAt: '2026-03-01T00:00:00.000Z',
  publishAttempts: 3,
  lastPublishError: '超时',
  lastEditedBy: 2,
  solutions: [1, 2],
  features: [
    { id: 'row-feature-1', text: '全能集成，一机多效' },
    { id: 'row-feature-2', text: '便携快勘，现场即检' },
  ],
  parameters: [{ id: 'row-param-1', label: '检测能力', value: '农药残留' }],
  sections: [
    {
      id: 'row-section-1',
      heading: '技术特点',
      text: '集成分光、胶体金等模块。',
      points: [{ id: 'row-point-1', text: '一体化' }],
    },
  ],
} as unknown as Parameters<typeof duplicateProductData>[0]

test('复制产品保留内容并生成副本标题与网址', () => {
  const copy = duplicateProductData(source, 'fd-f-pro-copy')
  assert.equal(copy.title, '痕量物质取证一体机（副本）')
  assert.equal(copy.slug, 'fd-f-pro-copy')
  assert.equal(copy.model, '')
  assert.equal(copy.evidence, '')
  assert.equal(copy.category, 'forensics')
  assert.equal(copy.image, 12)
  assert.equal(copy.imagePath, '/media/product-photos/fd-f-pro.jpg')
})

test('复制产品重置发布与审核流程字段', () => {
  const copy = duplicateProductData(source, 'fd-f-pro-copy')
  const record = copy as Record<string, unknown>
  for (const [key, value] of Object.entries(DUPLICATE_PRODUCT_RESET)) {
    assert.deepEqual(record[key], value, `${key} 应重置`)
  }
  for (const key of ['id', 'createdAt', 'updatedAt', 'lastEditedBy']) {
    assert.equal(key in record, false, `${key} 不应出现在副本数据中`)
  }
  assert.equal(record.reviewStatus, 'draft')
  assert.equal(record._status, 'draft')
  assert.equal(record.publishAt, null)
  assert.equal(record.publishAttempts, 0)
  assert.equal(record.lastPublishError, null)
})

test('复制时去掉数组行 id，避免与源产品行主键冲突', () => {
  const copy = duplicateProductData(source, 'fd-f-pro-copy') as Record<string, unknown>
  const features = copy.features as Array<Record<string, unknown>>
  assert.equal(features.length, 2)
  assert.equal('id' in features[0], false)
  assert.equal(features[0].text, '全能集成，一机多效')
  const sections = copy.sections as Array<Record<string, unknown>>
  assert.equal('id' in sections[0], false)
  const points = sections[0].points as Array<Record<string, unknown>>
  assert.equal('id' in points[0], false)
  assert.deepEqual(copy.solutions, [1, 2])
  assert.equal(copy.image, 12)
})

test('复制不改动原产品，网址候选递增', () => {
  duplicateProductData(source, 'fd-f-pro-copy')
  assert.equal((source as Record<string, unknown>)._status, 'published')
  assert.equal((source as Record<string, unknown>).reviewFingerprint, 'abc123')
  assert.equal(duplicateSlugCandidate('fd-f-pro', 1), 'fd-f-pro-copy')
  assert.equal(duplicateSlugCandidate('fd-f-pro', 2), 'fd-f-pro-copy-2')
  assert.equal(duplicateSlugCandidate('fd-f-pro', 7), 'fd-f-pro-copy-7')
})
