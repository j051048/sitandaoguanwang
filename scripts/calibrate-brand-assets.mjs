#!/usr/bin/env node
/**
 * 品牌标志高精度屏显校准：从 .local/brand-backup 中的原始 1494×390 母版提取
 * 蓝/红双通道软蒙版，重着色导出浅色顶栏、深色页脚与全套站点图标。
 * 幂等：每次均读取原始备份，不读取已校准产物。
 */
import { copyFile, mkdir, stat, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const originalPath = path.join(root, 'public/spaq/brand/header-logo.webp')
const backupDir = path.join(root, '.local/brand-backup')
const backupPath = path.join(backupDir, 'header-logo.orig.webp')

const LIGHT = {
  blue: [11, 79, 156], // #0B4F9C
  red: [214, 54, 41], // #D63629
}
const DARK = {
  blue: [255, 255, 255], // #FFFFFF
  red: [229, 75, 60], // #E54B3C
}
const EMBLEM_MAX_X = 430

const clamp01 = (value) => Math.min(1, Math.max(0, value))
const toByte = (value) => Math.max(0, Math.min(255, Math.round(value)))

async function ensureBackup() {
  await mkdir(backupDir, { recursive: true })
  try {
    await stat(backupPath)
  } catch {
    await copyFile(originalPath, backupPath)
    console.log(`[backup] 首次运行，已备份原始母版到 ${path.relative(root, backupPath)}`)
  }
}

async function extractMasks(buffer) {
  const { data, info } = await sharp(buffer).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  if (info.width !== 1494 || info.height !== 390) {
    throw new Error(`原始母版尺寸应为 1494×390，实际为 ${info.width}×${info.height}`)
  }
  const pixelCount = info.width * info.height
  const blueMask = new Float32Array(pixelCount)
  const redMask = new Float32Array(pixelCount)
  for (let p = 0; p < pixelCount; p += 1) {
    const i = p * 4
    const r = data[i]
    const g = data[i + 1]
    const b = data[i + 2]
    const alpha = data[i + 3] / 255
    if (alpha <= 0) continue
    const blueScore = Math.max(0, b - Math.max(r, g))
    const redScore = Math.max(0, r - Math.max(g, b))
    const total = blueScore + redScore
    if (total <= 0) continue
    blueMask[p] = alpha * (blueScore / total)
    redMask[p] = alpha * (redScore / total)
  }
  return { width: info.width, height: info.height, blueMask, redMask }
}

function renderLogo({ width, height, blueMask, redMask }, palette) {
  const out = Buffer.alloc(width * height * 4)
  for (let p = 0; p < width * height; p += 1) {
    const blue = blueMask[p]
    const red = redMask[p]
    const alpha = clamp01(blue + red)
    const i = p * 4
    if (alpha <= 0) {
      out[i] = 0
      out[i + 1] = 0
      out[i + 2] = 0
      out[i + 3] = 0
      continue
    }
    for (let c = 0; c < 3; c += 1) {
      out[i + c] = toByte((palette.blue[c] * blue + palette.red[c] * red) / (blue + red))
    }
    out[i + 3] = toByte(alpha * 255)
  }
  return out
}

function emblemBoundingBox({ width, height, blueMask, redMask }) {
  let minX = width
  let minY = height
  let maxX = -1
  let maxY = -1
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < Math.min(width, EMBLEM_MAX_X); x += 1) {
      const p = y * width + x
      if (blueMask[p] + redMask[p] <= 0.002) continue
      if (x < minX) minX = x
      if (x > maxX) maxX = x
      if (y < minY) minY = y
      if (y > maxY) maxY = y
    }
  }
  if (maxX < minX || maxY < minY) throw new Error('未能在母版左侧检测到图形徽标')
  return { left: minX, top: minY, width: maxX - minX + 1, height: maxY - minY + 1 }
}

function cropEmblem(masks, bbox) {
  const out = Buffer.alloc(bbox.width * bbox.height * 4)
  for (let y = 0; y < bbox.height; y += 1) {
    for (let x = 0; x < bbox.width; x += 1) {
      const source = (y + bbox.top) * masks.width + (x + bbox.left)
      const target = (y * bbox.width + x) * 4
      const blue = masks.blueMask[source]
      const red = masks.redMask[source]
      const alpha = clamp01(blue + red)
      if (alpha <= 0) continue
      for (let c = 0; c < 3; c += 1) {
        out[target + c] = toByte((LIGHT.blue[c] * blue + LIGHT.red[c] * red) / (blue + red))
      }
      out[target + 3] = toByte(alpha * 255)
    }
  }
  return out
}

async function makeIconMaster(emblem, bbox, marginRatio, size) {
  const inner = Math.round(size * (1 - marginRatio * 2))
  const resized = await sharp(emblem, { raw: { width: bbox.width, height: bbox.height, channels: 4 } })
    .resize({ width: inner, height: inner, fit: 'inside', kernel: 'lanczos3' })
    .png()
    .toBuffer()
  return sharp({
    create: { width: size, height: size, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
  })
    .composite([{ input: resized, gravity: 'center' }])
    .png()
    .toBuffer()
}

async function resizePng(input, size, background) {
  const pipeline = sharp(input).resize(size, size, { fit: 'contain', kernel: 'lanczos3' })
  if (background) pipeline.flatten({ background })
  return pipeline.png({ compressionLevel: 9, adaptiveFiltering: true }).toBuffer()
}

function makeAppleBackground(size) {
  const pad = Math.round(size * 0.045)
  const radius = Math.round(size * 0.215)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
    <defs>
      <radialGradient id="sheen" cx="50%" cy="32%" r="82%">
        <stop offset="0" stop-color="#FFFFFF"/>
        <stop offset="0.62" stop-color="#F4F8FC"/>
        <stop offset="1" stop-color="#E6F0FA"/>
      </radialGradient>
    </defs>
    <rect width="${size}" height="${size}" fill="#F4F8FC"/>
    <rect x="${pad}" y="${pad}" width="${size - pad * 2}" height="${size - pad * 2}" rx="${radius}" fill="url(#sheen)" stroke="#D3E3F3" stroke-width="${Math.max(2, Math.round(size * 0.006))}"/>
  </svg>`
  return Buffer.from(svg)
}

async function makeAppleIcon(emblem, bbox) {
  const masterSize = 720
  const iconMaster = await makeIconMaster(emblem, bbox, 0.14, masterSize)
  const master = await sharp(makeAppleBackground(masterSize))
    .composite([{ input: iconMaster, gravity: 'center' }])
    .png()
    .toBuffer()
  return resizePng(master, 180)
}

function buildIco(pngFrames) {
  const header = Buffer.alloc(6)
  header.writeUInt16LE(0, 0)
  header.writeUInt16LE(1, 2)
  header.writeUInt16LE(pngFrames.length, 4)
  let offset = 6 + pngFrames.length * 16
  const entries = []
  for (const { size, data } of pngFrames) {
    const entry = Buffer.alloc(16)
    entry.writeUInt8(size >= 256 ? 0 : size, 0)
    entry.writeUInt8(size >= 256 ? 0 : size, 1)
    entry.writeUInt8(0, 2)
    entry.writeUInt8(0, 3)
    entry.writeUInt16LE(1, 4)
    entry.writeUInt16LE(32, 6)
    entry.writeUInt32LE(data.length, 8)
    entry.writeUInt32LE(offset, 12)
    entries.push(entry)
    offset += data.length
  }
  return Buffer.concat([header, ...entries, ...pngFrames.map((frame) => frame.data)])
}

async function main() {
  await ensureBackup()
  const masks = await extractMasks(backupPath)
  const lightRaw = renderLogo(masks, LIGHT)
  const darkRaw = renderLogo(masks, DARK)
  const bbox = emblemBoundingBox(masks)
  const emblem = cropEmblem(masks, bbox)

  const outputs = []
  const writeLogo = async (relativePath, raw) => {
    const target = path.join(root, relativePath)
    await sharp(raw, { raw: { width: masks.width, height: masks.height, channels: 4 } })
      .webp({ lossless: true, quality: 100, effort: 6 })
      .toFile(target)
    outputs.push(relativePath)
  }
  await writeLogo('public/spaq/brand/header-logo.webp', lightRaw)
  await writeLogo('public/spaq/brand/footer-logo-dark.webp', darkRaw)

  const iconMaster = await makeIconMaster(emblem, bbox, 0.08, 512)
  const icon64 = await resizePng(iconMaster, 64)
  const favicon64 = await resizePng(iconMaster, 64)
  const apple = await makeAppleIcon(emblem, bbox)
  const frames = []
  for (const size of [16, 32, 48]) {
    frames.push({ size, data: await resizePng(iconMaster, size) })
  }
  const ico = buildIco(frames)

  const writeBuffers = [
    ['public/icon.png', icon64],
    ['public/spaq/brand/favicon-64.png', favicon64],
    ['public/apple-touch-icon.png', apple],
    ['public/favicon.ico', ico],
  ]
  for (const [relativePath, data] of writeBuffers) {
    await writeFile(path.join(root, relativePath), data)
    outputs.push(relativePath)
  }

  console.log(`[emblem] 检测包围盒 x=${bbox.left} y=${bbox.top} ${bbox.width}×${bbox.height}`)
  for (const relativePath of outputs) {
    const file = await stat(path.join(root, relativePath))
    console.log(`[written] ${relativePath} (${file.size} bytes)`)
  }
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
