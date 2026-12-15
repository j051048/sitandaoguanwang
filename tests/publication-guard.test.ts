import assert from 'node:assert/strict'
import test from 'node:test'
import { reviewFingerprint } from '../src/lib/review-version'
import { Articles, Products } from '../src/cms/collections'
import { scheduledPublishingEnabled } from '../src/lib/scheduling'

const productBeforeChange = Products.hooks?.beforeChange?.[0] as (args: {
  data: Record<string, unknown>
  originalDoc?: Record<string, unknown> | null
  req: { user: { id?: number; role: string } | null; url?: string }
  operation: 'create' | 'update'
  context?: Record<string, unknown>
}) => Promise<Record<string, unknown>>

const articleBeforeChange = Articles.hooks?.beforeChange?.[0] as typeof productBeforeChange

test('staff can publish articles and take published content offline directly without review hurdles', async () => {
  const published = await articleBeforeChange({
    data: { _status: 'published', publishAt: '2026-12-31T00:00:00.000Z' },
    originalDoc: { id: 1, _status: 'draft', title: '新闻标题', description: '新闻简介', evidence: '新闻原稿' },
    req: { user: { id: 2, role: 'admin' } },
    operation: 'update',
  })
  assert.equal(published.publishAt, null)
  assert.equal(published.lastEditedBy, 2)

  await assert.doesNotReject(() => productBeforeChange({
    data: { _status: 'draft' },
    originalDoc: { id: 1, _status: 'published', imagePath: '/spaq/media/efd-f-pro.webp' },
    req: { user: { id: 2, role: 'admin' }, url: '/api/products/1' },
    operation: 'update',
  }))
})

test('scheduled publishing is disabled by default and only enabled explicitly', () => {
  assert.equal(scheduledPublishingEnabled({}), false)
  assert.equal(scheduledPublishingEnabled({ SCHEDULED_PUBLISH_ENABLED: 'false' }), false)
  assert.equal(scheduledPublishingEnabled({ SCHEDULED_PUBLISH_ENABLED: 'true' }), true)
})

test('scheduled publication applies the same product cover check as manual publishing', async () => {
  const completeProduct = {
    title: '痕量物质取证一体机',
    slug: 'efd-f-pro',
    model: 'FD-F-Pro',
    category: 'forensics', evidence: '规格书第 5 页', reviewedBy: 2, reviewedAt: '2025-01-01T00:00:00Z',
    reviewStatus: 'approved', publishAt: '2025-01-02T00:00:00Z', updatedAt: '2025-01-01T00:00:00Z',
    description: '集成分光与胶体金模块，用于现场快速筛查。',
  }
  await assert.rejects(
    productBeforeChange({
      data: { _status: 'published' },
      originalDoc: { ...completeProduct, _status: 'draft', image: null, imagePath: null, reviewFingerprint: reviewFingerprint('products', { ...completeProduct, imagePath: null }) },
      req: { user: { role: 'admin' } },
      operation: 'update',
      context: { scheduledPublish: true, scheduleVersion: completeProduct.updatedAt },
    }),
    /封面/,
  )
  await assert.doesNotReject(() => productBeforeChange({
    data: { _status: 'published' },
    originalDoc: { ...completeProduct, _status: 'draft', image: null, imagePath: '/spaq/media/efd-f-pro.webp', reviewFingerprint: reviewFingerprint('products', { ...completeProduct, imagePath: '/spaq/media/efd-f-pro.webp' }) },
    req: { user: { role: 'admin' } },
    operation: 'update',
    context: { scheduledPublish: true, scheduleVersion: completeProduct.updatedAt },
  }))
})
