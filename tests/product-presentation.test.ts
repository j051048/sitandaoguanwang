import assert from 'node:assert/strict'
import test from 'node:test'
import products from '../src/data/products.json'
import { productName, productPurpose } from '../src/lib/product-presentation'

test('product names remove a redundant leading model only', () => {
  const product = { title: 'EFD-F便携式拉曼光谱仪', model: 'EFD-F', description: '', slug: 'new' }
  assert.equal(productName(product), '便携式拉曼光谱仪')
  assert.equal(productName({ ...product, title: '设备 EFD-F' }), '设备 EFD-F')
  assert.equal(productName({ ...product, title: 'EFD-F' }), 'EFD-F')
  assert.equal(productName({ ...product, model: undefined }), product.title)
})

test('all imported products retain short, nonempty presentation text', () => {
  for (const product of products) {
    assert.ok(productName(product).length)
    assert.ok(productPurpose(product).length > 1)
    assert.ok(productPurpose(product).length <= 43)
  }
})

test('new CMS products use their own description as a fallback', () => {
  assert.equal(productPurpose({ title: '新产品', slug: 'new', description: '现场检测。完整说明在此。' }), '现场检测。')
})
