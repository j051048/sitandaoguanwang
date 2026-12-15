import assert from 'node:assert/strict'
import test from 'node:test'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { safeImageOf, safeProductImageOf, validateImportedImagePath } from '../src/lib/content-image'
import { withImageDimensions } from '../src/lib/rich-content-image'

type NamedAsset = { src?: string; thumb?: string; desktop?: string; mobile?: string; file?: string; cover?: string; coverThumb?: string }
const readData = <T>(name: string): T => JSON.parse(readFileSync(new URL(`../src/data/spaq/${name}.json`, import.meta.url), 'utf8')) as T
const publicFile = (value: string) => new URL(`../public${value}`, import.meta.url)

test('imported images allow optional fields and existing site assets', () => {
  for (const value of [undefined, null, '', '/spaq/media/photo.jpg', '/spaq/nested/photo.PNG', '/spaq/photo.avif']) {
    assert.equal(validateImportedImagePath(value), true, String(value))
  }
})

test('imported images reject external URLs, malformed paths, non-images and traversal', () => {
  for (const value of [42, 'https://example.com/photo.jpg', '//example.com/photo.jpg', 'spaq/photo.jpg', '/files/photo.jpg', '/images/photo.jpg', '/spaq/photo.pdf', '/spaq/photo.svg', '/spaq/../secret.jpg', '/spaq/./photo.jpg', '/spaq//photo.jpg', '/spaq/%2e%2e/photo.jpg', '/spaq/photo.jpg?x=1', '/spaq/photo.jpg#part', '/spaq\\photo.jpg', '/spaq/photo.jpg\n']) {
    assert.equal(typeof validateImportedImagePath(value), 'string', String(value))
    assert.equal(safeImageOf({ imagePath: value as string }), '/spaq/brand/hero-buoy.webp', String(value))
  }
})

test('target content only references existing /spaq/ assets', () => {
  const products = readData<Array<{ id: string; cover: string; coverThumb: string; gallery?: NamedAsset[] }>>('products')
  const solutions = readData<Array<{ id: string; cover: string; coverThumb: string; contentHtml?: string }>>('solutions')
  const cases = readData<Array<{ id: string; cover: string; coverThumb: string; contentHtml?: string }>>('cases')
  const news = readData<Array<{ id: string; cover: string; coverThumb: string; contentHtml?: string }>>('news')
  const materials = readData<{ documents: Array<{ slug: string; file: string; images?: NamedAsset[] }> }>('materials')
  const home = readData<{ banners: NamedAsset[] }>('home')

  const checkAsset = (value: unknown, label: string) => {
    assert.equal(validateImportedImagePath(value), true, `${label}: ${String(value)}`)
    assert.equal(existsSync(publicFile(value as string)), true, `${label}: ${String(value)}`)
  }
  for (const doc of products) {
    checkAsset(doc.cover, `product ${doc.id}`)
    checkAsset(doc.coverThumb, `product ${doc.id}`)
    for (const image of doc.gallery || []) {
      checkAsset(image.src, `product gallery ${doc.id}`)
      checkAsset(image.thumb, `product gallery thumb ${doc.id}`)
    }
  }
  for (const doc of [...solutions, ...cases, ...news]) {
    checkAsset(doc.cover, `content ${doc.id}`)
    checkAsset(doc.coverThumb, `content ${doc.id}`)
  }
  for (const doc of materials.documents) {
    assert.match(doc.file, /^\/spaq\/materials\//, `material ${doc.slug}`)
    assert.equal(existsSync(publicFile(doc.file)), true, `material ${doc.slug}: ${doc.file}`)
    for (const image of doc.images || []) {
      checkAsset(image.src, `material image ${doc.slug}`)
      checkAsset(image.thumb, `material image thumb ${doc.slug}`)
    }
  }
  for (const banner of home.banners) {
    checkAsset(banner.desktop, 'home banner desktop')
    checkAsset(banner.mobile, 'home banner mobile')
  }
})

test('valid uploads take precedence and same-site URLs preserve cache versions when made relative', () => {
  const image = { url: 'https://cms.standards.example/api/media/file/photo.png', mimeType: 'image/png', updatedAt: '2026-10-15T00:00:00Z' }
  assert.equal(safeImageOf({ image, imagePath: '/spaq/media/other.webp' }, 'https://cms.standards.example'), `/api/media/file/photo.png?v=${Date.parse(image.updatedAt)}`)
  assert.equal(safeImageOf({ image: { url: '/api/media/file/photo.jpg' } }), '/api/media/file/photo.jpg')
  assert.equal(safeImageOf({ image: { url: 'https://store.public.blob.vercel-storage.com/photo.webp', mimeType: 'image/webp' } }), 'https://store.public.blob.vercel-storage.com/photo.webp')
})

test('bad historical uploads fall back to a valid imported image or the default hero', () => {
  for (const image of [42, { url: '/api/media/file/file.pdf', mimeType: 'application/pdf' }, { url: '/api/media/file/photo.jpg', mimeType: 'text/plain' }, { url: 'https://example.com/photo.jpg' }, { url: '//store.public.blob.vercel-storage.com/photo.jpg' }, { url: 'https://bad.store.public.blob.vercel-storage.com/photo.jpg' }]) {
    assert.equal(safeImageOf({ image, imagePath: '/spaq/media/other.webp' }), '/spaq/media/other.webp')
    assert.equal(safeImageOf({ image }), '/spaq/brand/hero-buoy.webp')
  }
})

test('product images keep only valid /spaq/ imports and uploads take precedence', () => {
  assert.equal(safeProductImageOf({ slug: '422', imagePath: '/spaq/media/product.webp' }), '/spaq/media/product.webp')
  assert.equal(safeProductImageOf({ slug: '422', imagePath: '/spaq/media/product.webp', image: { url: '/api/media/file/verified.webp' } }), '/api/media/file/verified.webp')
  assert.equal(safeProductImageOf({ slug: 'legacy', imagePath: '/images/legacy.webp' }), '')
})

test('every rich-text image has a dimension entry and render-time dimensions', () => {
  const dimensions = JSON.parse(readFileSync(new URL('../src/lib/rich-image-dimensions.json', import.meta.url), 'utf8')) as Record<string, number[]>
  const dataDir = new URL('../src/data/spaq/', import.meta.url)
  const sources = new Set<string>()
  const visit = (value: unknown) => {
    if (typeof value === 'string') {
      for (const match of value.matchAll(/<img\b[^>]*\bsrc=["']([^"']+)["']/gi)) sources.add(match[1])
    } else if (Array.isArray(value)) value.forEach(visit)
    else if (value && typeof value === 'object') Object.values(value).forEach(visit)
  }
  for (const name of readdirSync(dataDir).filter(name => name.endsWith('.json'))) visit(JSON.parse(readFileSync(new URL(name, dataDir), 'utf8')))
  assert.ok(sources.size > 0)
  for (const src of sources) {
    assert.equal(dimensions[src]?.length, 2, src)
    assert.equal(existsSync(publicFile(src)), true, src)
  }
  const html = '<p>intro</p><img alt="" class="spaq-richtext-img" loading="lazy" src="/spaq/media/eafc067f413239.webp"/><img width="10" height="20" src="/spaq/media/eafc067f413239.webp">'
  const output = withImageDimensions(html)
  assert.match(output, /<img width="605" height="837" alt=""[^>]*eafc067f413239/)
  assert.match(output, /<img width="10" height="20" src="[^"]*eafc067f413239/)
  assert.equal(withImageDimensions('<img src="/unknown.webp">'), '<img src="/unknown.webp">')
  assert.equal(withImageDimensions('<img src="https://example.com/photo.jpg">'), '<img src="https://example.com/photo.jpg">')
})
