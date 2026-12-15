import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'

/**
 * A04：上传原件的受控存档。
 *
 * 公开页面只应拿到按用途压缩、去掉元数据的衍生图；原件（可能是十几 MB、
 * 带拍摄地点和设备的原片）存放在 Web 根目录之外的目录里，只有登录的同事
 * 通过 `/api/media/original/:id` 才能取回。文件名用内容哈希，既能去重，
 * 也能在替换图片后核对“原件字节没有变”。
 */
export { archiveSummary, formatBytes, sizeSaving } from './media-size-format'

export type StoredOriginal = { relativePath: string; sha256: string; bytes: number }

const pending = new WeakMap<object, StoredOriginal>()

export function originalsDir() {
  return path.resolve(process.env.MEDIA_ORIGINALS_DIR || path.join(process.cwd(), '.local', 'media-originals'))
}

function extensionFor(mimeType: string | null | undefined, data: Buffer) {
  if (mimeType === 'image/jpeg') return '.jpg'
  if (mimeType === 'image/png') return '.png'
  if (mimeType === 'image/webp') return '.webp'
  // Fall back to magic bytes so a mislabelled upload still lands in a sane file.
  if (data[0] === 0xff && data[1] === 0xd8) return '.jpg'
  if (data[0] === 0x89 && data[1] === 0x50) return '.png'
  if (data.subarray(8, 12).toString('latin1') === 'WEBP') return '.webp'
  return '.bin'
}

/** Copy the untouched upload into the archive. Identical bytes reuse the same file. */
export async function storeOriginal(input: { data: Buffer; mimeType?: string | null }): Promise<StoredOriginal> {
  const sha256 = createHash('sha256').update(input.data).digest('hex')
  const relativePath = path.posix.join(sha256.slice(0, 2), `${sha256}${extensionFor(input.mimeType, input.data)}`)
  const target = path.join(originalsDir(), relativePath)
  await mkdir(path.dirname(target), { recursive: true })
  try {
    await writeFile(target, input.data, { flag: 'wx' })
  } catch (error) {
    // Content-addressed: an existing file with this hash is byte-identical.
    if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error
  }
  return { relativePath, sha256, bytes: input.data.length }
}

/** Read an archived original. Refuses paths that escape the archive root. */
export async function readOriginal(relativePath: string) {
  const root = originalsDir()
  const target = path.resolve(root, relativePath)
  if (target !== root && !target.startsWith(`${root}${path.sep}`)) throw new Error('原始文件路径无效')
  return readFile(target)
}

export function stashOriginal(request: object, stored: StoredOriginal) {
  pending.set(request, stored)
}

export function takeOriginal(request: object) {
  const stored = pending.get(request)
  pending.delete(request)
  return stored
}
