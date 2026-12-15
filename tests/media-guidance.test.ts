import assert from 'node:assert/strict'
import test from 'node:test'
import sharp from 'sharp'
import {
  MEDIA_LIMITS,
  imagePixelProblems,
  imageQualityAdvice,
  inspectUploadImage,
  mediaSizeProblem,
  normalizeUploadImage,
} from '../src/lib/media-guidance'

test('15 MB 上限给出可读提示，未超限放行', () => {
  assert.equal(mediaSizeProblem(1024 * 1024), null)
  assert.equal(mediaSizeProblem(MEDIA_LIMITS.bytes), null)
  assert.match(mediaSizeProblem(MEDIA_LIMITS.bytes + 1) ?? '', /15 MB/)
  assert.match(mediaSizeProblem(20 * 1024 * 1024) ?? '', /约 20 MB/)
})

test('像素检查拦住过大与过小的图，正常尺寸通过', () => {
  assert.deepEqual(imagePixelProblems(1600, 1200), [])
  assert.match(imagePixelProblems(0, 0).join(' '), /无法读取图片尺寸/)
  assert.match(imagePixelProblems(13000, 800).join(' '), /长边不能超过 12000/)
  assert.match(imagePixelProblems(8000, 8000).join(' '), /6000 万像素/)
  assert.match(imagePixelProblems(1000, 200).join(' '), /短边至少 320/)
})

test('尺寸建议不阻断上传，只提示裁切与清晰度', () => {
  assert.equal(imageQualityAdvice(1600, 1200), null)
  assert.match(imageQualityAdvice(640, 480) ?? '', /偏小/)
  assert.match(imageQualityAdvice(1600, 900) ?? '', /不是 4:3/)
})

test('上传图按 EXIF 方向摆正并去掉元数据', async () => {
  const source = await sharp({ create: { width: 120, height: 60, channels: 3, background: '#2f6f6a' } })
    .jpeg()
    .withMetadata({ orientation: 6 })
    .toBuffer()
  assert.deepEqual(await inspectUploadImage(source), { width: 60, height: 120, orientation: 6 })

  const normalized = await normalizeUploadImage(source, 'image/jpeg')
  assert.equal(normalized.width, 60)
  assert.equal(normalized.height, 120)
  const meta = await sharp(normalized.data).metadata()
  assert.equal(meta.format, 'jpeg')
  assert.equal(meta.orientation, undefined)
  assert.equal(meta.exif, undefined)
})

test('透明底 PNG 重编码后仍是 PNG 且保留透明通道', async () => {
  const source = await sharp({ create: { width: 64, height: 64, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .png()
    .toBuffer()
  const normalized = await normalizeUploadImage(source, 'image/png')
  const meta = await sharp(normalized.data).metadata()
  assert.equal(meta.format, 'png')
  assert.equal(meta.hasAlpha, true)
})
