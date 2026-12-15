import assert from 'node:assert/strict'
import test from 'node:test'
import { safeImageOf, safeProductImageOf, validateImportedImagePath } from '../src/lib/content-image'
import products from '../src/data/products.json'
import { articleSeeds, caseSeeds, solutionSeeds } from '../src/data/editorial'

test('imported images allow optional fields and existing site assets', () => {
  for (const value of [undefined, null, '', '/images/photo.jpg', '/images/nested/photo.PNG', '/images/photo.avif']) {
    assert.equal(validateImportedImagePath(value), true, String(value))
  }
  for (const doc of [...products, ...articleSeeds, ...caseSeeds, ...solutionSeeds]) {
    if ('imagePath' in doc) assert.equal(validateImportedImagePath(doc.imagePath), true, doc.slug)
    if ('gallery' in doc) for (const item of doc.gallery || []) assert.equal(validateImportedImagePath(item.imagePath), true, doc.slug)
  }
})

test('imported images reject external URLs, malformed paths, non-images and traversal', () => {
  for (const value of [42, 'https://example.com/photo.jpg', '//example.com/photo.jpg', 'images/photo.jpg', '/files/photo.jpg', '/images/photo.pdf', '/images/photo.svg', '/images/../secret.jpg', '/images/./photo.jpg', '/images//photo.jpg', '/images/%2e%2e/photo.jpg', '/images/photo.jpg?x=1', '/images/photo.jpg#part', '/images\\photo.jpg', '/images/photo.jpg\n']) {
    assert.equal(typeof validateImportedImagePath(value), 'string', String(value))
    assert.equal(safeImageOf({ imagePath: value as string }), '/images/hero.webp', String(value))
  }
})

test('valid uploads take precedence and same-site URLs preserve cache versions when made relative', () => {
  const image = { url: 'https://gw.zhz-tech.com/api/media/file/photo.png', mimeType: 'image/png', updatedAt: '2026-10-15T00:00:00Z' }
  assert.equal(safeImageOf({ image, imagePath: '/images/other.webp' }, 'https://gw.zhz-tech.com'), `/api/media/file/photo.png?v=${Date.parse(image.updatedAt)}`)
  assert.equal(safeImageOf({ image: { url: '/api/media/file/photo.jpg' } }), '/api/media/file/photo.jpg')
  assert.equal(safeImageOf({ image: { url: 'https://store.public.blob.vercel-storage.com/photo.webp', mimeType: 'image/webp' } }), 'https://store.public.blob.vercel-storage.com/photo.webp')
})

test('bad historical uploads fall back to a valid imported image or the default hero', () => {
  for (const image of [42, { url: '/api/media/file/file.pdf', mimeType: 'application/pdf' }, { url: '/api/media/file/photo.jpg', mimeType: 'text/plain' }, { url: 'https://example.com/photo.jpg' }, { url: '//store.public.blob.vercel-storage.com/photo.jpg' }, { url: 'https://bad.store.public.blob.vercel-storage.com/photo.jpg' }]) {
    assert.equal(safeImageOf({ image, imagePath: '/images/other.webp' }), '/images/other.webp')
    assert.equal(safeImageOf({ image }), '/images/hero.webp')
  }
})

test('legacy EFD-F and EFD-F-Pro archive paths upgrade to verified product photos while uploads take precedence', () => {
  const archived = { slug: 'efd-f', imagePath: '/images/efd-f.webp' }
  assert.equal(safeProductImageOf(archived), '/images/product-photos/efd-f.webp')
  assert.equal(safeProductImageOf({ ...archived, image: { url: '/api/media/file/verified.webp' } }), '/api/media/file/verified.webp')
  assert.equal(safeProductImageOf({ slug: 'efd-f-pro', imagePath: '/images/efd-f-pro.webp' }), '/images/product-photos/efd-f-pro.webp')
})
