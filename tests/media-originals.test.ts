import assert from 'node:assert/strict'
import test from 'node:test'
import { mkdtempSync, rmSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import sharp from 'sharp'
import { originalsDir, readOriginal, storeOriginal, takeOriginal, stashOriginal } from '../src/lib/media-originals'
import { archiveSummary, formatBytes, sizeSaving } from '../src/lib/media-size-format'
import { inspectUploadImage, mediaSizeProblem, normalizeUploadImage } from '../src/lib/media-guidance'

function withArchive<T>(run: (dir: string) => Promise<T>) {
  const dir = mkdtempSync(path.join(tmpdir(), 'zhz-media-originals-'))
  const previous = process.env.MEDIA_ORIGINALS_DIR
  process.env.MEDIA_ORIGINALS_DIR = dir
  return run(dir).finally(() => {
    if (previous === undefined) delete process.env.MEDIA_ORIGINALS_DIR
    else process.env.MEDIA_ORIGINALS_DIR = previous
    rmSync(dir, { recursive: true, force: true })
  })
}

test('the archive keeps the untouched original and reuses identical bytes', () => withArchive(async dir => {
  assert.equal(originalsDir(), path.resolve(dir))
  const data = Buffer.from('original picture bytes')
  const first = await storeOriginal({ data, mimeType: 'image/jpeg' })
  const second = await storeOriginal({ data, mimeType: 'image/jpeg' })
  assert.equal(first.sha256, second.sha256)
  assert.equal(first.relativePath, second.relativePath)
  assert.equal(first.bytes, data.length)
  assert.match(first.relativePath, /^[0-9a-f]{2}\/[0-9a-f]{64}\.jpg$/)
  assert.deepEqual(await readOriginal(first.relativePath), data)
  assert.deepEqual(await readFile(path.join(dir, first.relativePath)), data)
}))

test('different bytes get different archive entries so replacements never overwrite history', () => withArchive(async () => {
  const a = await storeOriginal({ data: Buffer.from('first version'), mimeType: 'image/png' })
  const b = await storeOriginal({ data: Buffer.from('second version'), mimeType: 'image/png' })
  assert.notEqual(a.relativePath, b.relativePath)
  assert.notEqual(a.sha256, b.sha256)
}))

test('the archive refuses paths that escape its root', () => withArchive(async dir => {
  await assert.rejects(readOriginal('../../etc/passwd'), /原始文件路径无效/)
  await assert.rejects(readOriginal('../escaped.txt'), /原始文件路径无效/)
}))

test('a pending original travels with one request and is consumed once', () => {
  const request = {}
  const stored = { relativePath: 'ab/hash.jpg', sha256: 'hash', bytes: 10 }
  stashOriginal(request, stored)
  assert.deepEqual(takeOriginal(request), stored)
  assert.equal(takeOriginal(request), undefined)
})

test('size helpers describe real savings and legacy uploads honestly', () => {
  assert.equal(formatBytes(0), '—')
  assert.equal(formatBytes(900), '900 B')
  assert.equal(formatBytes(2048), '2 KB')
  assert.equal(formatBytes(3 * 1024 * 1024), '3.0 MB')
  assert.equal(sizeSaving(1000, 250), 75)
  assert.equal(sizeSaving(1000, 1200), null)
  assert.equal(sizeSaving(null, 100), null)

  const archived = archiveSummary({ originalArchive: 'archived', originalSha256: 'abcdef0123456789ff', originalBytes: 4000, filesize: 1000, sizes: { card: { filesize: 300 } } })
  assert.equal(archived.archived, true)
  assert.equal(archived.checksum, 'abcdef0123456789')
  assert.equal(archived.saving, 75)
  assert.equal(archived.lines[0].value, '4 KB')
  assert.equal(archived.lines[2].value, '300 B')

  const legacy = archiveSummary({ filesize: 1000, sizes: null })
  assert.equal(legacy.archived, false)
  assert.match(legacy.lines[0].value, /没有存档原件/)
  assert.equal(legacy.saving, null)
})

test('transparent PNG keeps its alpha channel after normalization', async () => {
  const source = await sharp({ create: { width: 40, height: 40, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).png().toBuffer()
  const normalized = await normalizeUploadImage(source, 'image/png')
  const meta = await sharp(normalized.data).metadata()
  assert.equal(meta.width, 40)
  assert.equal(meta.height, 40)
  assert.equal(meta.hasAlpha, true)
})

test('EXIF orientation is applied once and the metadata is dropped', async () => {
  const source = await sharp({ create: { width: 80, height: 40, channels: 3, background: '#ffffff' } }).jpeg().withMetadata({ orientation: 6 }).toBuffer()
  const inspected = await inspectUploadImage(source)
  assert.deepEqual({ width: inspected.width, height: inspected.height }, { width: 40, height: 80 })
  const normalized = await normalizeUploadImage(source, 'image/jpeg')
  assert.deepEqual({ width: normalized.width, height: normalized.height }, { width: 40, height: 80 })
  const meta = await sharp(normalized.data).metadata()
  assert.equal(meta.orientation ?? 1, 1)
})

test('size and pixel limits block oversized uploads but keep the 15 MB edge usable', () => {
  assert.equal(mediaSizeProblem(15 * 1024 * 1024), null)
  assert.match(mediaSizeProblem(15 * 1024 * 1024 + 1) ?? '', /15 MB/)
  assert.equal(mediaSizeProblem(1024), null)
})

test('corrupt bytes fail loudly instead of producing a blank public image', async () => {
  await assert.rejects(normalizeUploadImage(Buffer.from('not an image'), 'image/jpeg'))
})
