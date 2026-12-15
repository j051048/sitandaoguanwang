import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
import { productName, productPurpose } from '../src/lib/product-presentation'

test('product names remove a redundant leading model only', () => {
  const product = { title: 'STD-900走航式营养盐分析仪', model: 'STD-900', description: '', slug: '422' }
  assert.equal(productName(product), '走航式营养盐分析仪')
  assert.equal(productName({ ...product, title: '设备 STD-900' }), '设备 STD-900')
  assert.equal(productName({ ...product, title: 'STD-900' }), 'STD-900')
  assert.equal(productName({ ...product, model: undefined }), product.title)
})

test('target products retain nonempty presentation text', () => {
  const products = JSON.parse(readFileSync(new URL('../src/data/spaq/products.json', import.meta.url), 'utf8')) as Array<{ id: string; title: string; summary: string }>
  assert.ok(products.length > 0)
  for (const row of products) {
    const product = { title: row.title, description: row.summary, slug: row.id }
    assert.ok(productName(product).length)
    assert.ok(productPurpose(product).length > 1)
  }
})

test('new CMS products use their own description as a fallback', () => {
  assert.equal(productPurpose({ title: '新产品', slug: 'new', description: '现场检测。完整说明在此。' }), '现场检测。')
})
