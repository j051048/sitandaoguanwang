import sharp from 'sharp'

export const MEDIA_LIMITS = {
  bytes: 15 * 1024 * 1024,
  minEdge: 320,
  maxEdge: 12_000,
  maxPixels: 60_000_000,
}

export const IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const

export const MEDIA_ADVICE =
  '产品图建议 1600×1200（4:3）或更大；现场照片长边至少 1200 像素；透明底 PNG 会保留透明。上传后系统会按拍摄方向摆正、去掉设备与定位等元数据，并生成 720×540 的卡片图，原图仍保留。'

export function mediaSizeProblem(bytes: number): string | null {
  if (bytes > MEDIA_LIMITS.bytes) {
    const mb = Math.round(bytes / 1024 / 1024)
    return `这个文件约 ${mb} MB，超过了 15 MB 上限；请压缩到 15 MB 以内再上传。`
  }
  return null
}

/** 返回阻断性问题（空数组表示可以上传）。尺寸比例只做提醒，不阻断。 */
export function imagePixelProblems(width: number, height: number): string[] {
  if (!width || !height) return ['无法读取图片尺寸，请换一张 JPG、PNG 或 WebP 图片再试。']
  const problems: string[] = []
  if (width > MEDIA_LIMITS.maxEdge || height > MEDIA_LIMITS.maxEdge) {
    problems.push(`图片长边不能超过 ${MEDIA_LIMITS.maxEdge} 像素，请先缩小再上传。`)
  }
  if (width * height > MEDIA_LIMITS.maxPixels) {
    problems.push('图片总像素过大，请缩小到 6000 万像素以内再上传。')
  }
  if (Math.min(width, height) < MEDIA_LIMITS.minEdge) {
    problems.push(`图片短边至少 ${MEDIA_LIMITS.minEdge} 像素，否则官网放大后会糊。`)
  }
  return problems
}

export function imageQualityAdvice(width: number, height: number): string | null {
  if (!width || !height) return null
  if (Math.min(width, height) < 800) return '这张图偏小，产品页放大后可能不清楚；建议长边 1600 像素以上。'
  const ratio = width / height
  if (Math.abs(ratio - 4 / 3) > 0.12) return '这张图不是 4:3，卡片区会按中心裁切；如主体靠边，建议先在本地裁好再上传。'
  return null
}

export async function inspectUploadImage(data: Buffer) {
  const meta = await sharp(data).metadata()
  const rotated = meta.orientation && meta.orientation >= 5 && meta.orientation <= 8
  return {
    width: rotated ? (meta.height ?? 0) : (meta.width ?? 0),
    height: rotated ? (meta.width ?? 0) : (meta.height ?? 0),
    orientation: meta.orientation ?? 1,
  }
}

/** 按 EXIF 方向摆正、重新编码并去掉 EXIF/ICC/定位等元数据；返回新 Buffer 与最终尺寸。 */
export async function normalizeUploadImage(data: Buffer, mimeType: string): Promise<{ data: Buffer; width: number; height: number }> {
  let pipeline = sharp(data).rotate()
  if (mimeType === 'image/jpeg') pipeline = pipeline.jpeg({ quality: 86, mozjpeg: true })
  else if (mimeType === 'image/webp') pipeline = pipeline.webp({ quality: 86 })
  else pipeline = pipeline.png({ compressionLevel: 9 })
  const result = await pipeline.toBuffer({ resolveWithObject: true })
  return { data: result.data, width: result.info.width, height: result.info.height }
}
