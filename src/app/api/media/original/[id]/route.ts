import { getPayload } from 'payload'
import config from '@payload-config'
import type { User } from '@/payload-types'
import { readOriginal } from '@/lib/media-originals'

/**
 * A04：原件的受控取回。只有登录的同事能下载，公开页面永远拿不到这个地址。
 */
export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params
  const mediaID = Number(id)
  if (!Number.isSafeInteger(mediaID) || mediaID <= 0) {
    return Response.json({ ok: false, error: '没有找到这份素材。' }, { status: 404 })
  }
  const payload = await getPayload({ config })
  const authHeaders = new Headers(request.headers)
  authHeaders.delete('origin')
  authHeaders.delete('referer')
  let user: User | null = null
  try {
    const auth = await payload.auth({ headers: authHeaders })
    user = (auth.user as User | null) ?? null
  } catch {
    user = null
  }
  if (!user) return Response.json({ ok: false, error: '请先登录后台再下载原件。' }, { status: 401 })

  const media = await payload.findByID({ collection: 'media', id: mediaID, depth: 0, overrideAccess: false, user, disableErrors: true }).catch(() => null)
  if (!media) return Response.json({ ok: false, error: '没有找到这份素材。' }, { status: 404 })
  if (media.originalArchive !== 'archived' || !media.originalPath) {
    return Response.json({ ok: false, error: '这份素材没有存档原件。' }, { status: 404 })
  }

  let data: Buffer
  try {
    data = await readOriginal(media.originalPath)
  } catch {
    console.error('[media] 存档原件读取失败', { id: mediaID })
    return Response.json({ ok: false, error: '原件文件暂时读不到，请通知技术同事检查存档目录。' }, { status: 500 })
  }
  const name = media.filename || `media-${mediaID}`
  return new Response(new Uint8Array(data), {
    headers: {
      'Content-Type': media.mimeType || 'application/octet-stream',
      'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(name)}`,
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
