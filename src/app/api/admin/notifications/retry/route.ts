import { getPayload } from 'payload'
import config from '@payload-config'
import type { User } from '@/payload-types'
import { notifyInquiry, pool } from '@/lib/inquiries'

/**
 * A02：受权限保护的人工重试。
 *
 * 定时任务会自行重试，这里只处理已经退避到很晚或次数耗尽、内勤确认现在必须发出的情况。
 * 已发送的咨询永远不会被再次发送；重置只影响待发状态，不修改客户提交的内容。
 */
export async function POST(request: Request) {
  const site = request.headers.get('sec-fetch-site')
  if (site && !['same-origin', 'same-site', 'none'].includes(site)) {
    return Response.json({ ok: false, error: '请求来源不被允许。' }, { status: 403 })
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
  if (!user) {
    return Response.json({ ok: false, error: '登录状态已失效，请重新登录后再试。' }, { status: 401 })
  }

  const body = (await request.json().catch(() => null)) as { id?: unknown } | null
  const id = Number(body?.id)
  if (!Number.isSafeInteger(id) || id <= 0) {
    return Response.json({ ok: false, error: '没有找到要重试的咨询。' }, { status: 400 })
  }

  const inquiry = await payload.findByID({ collection: 'inquiries', id, depth: 0, overrideAccess: false, user }).catch(() => null)
  if (!inquiry) return Response.json({ ok: false, error: '没有找到要重试的咨询。' }, { status: 404 })
  if (inquiry.notificationStatus === 'sent') {
    return Response.json({ ok: false, error: '这条咨询已经通知过，无需重试。' }, { status: 409 })
  }

  // Queue bookkeeping is worker-owned (the form hook strips it), so the reset is a direct, guarded update.
  const reset = await pool.query(
    `UPDATE inquiries
        SET notification_status = 'pending', notification_attempts = 0,
            notification_next_attempt_at = NULL, notification_lease_until = NULL, notification_token = NULL
      WHERE id = $1 AND notification_status <> 'sent'`,
    [id],
  )
  if (!reset.rowCount) {
    return Response.json({ ok: false, error: '这条咨询已经通知过，无需重试。' }, { status: 409 })
  }
  const result = await notifyInquiry({ id })
  const state = await payload.findByID({ collection: 'inquiries', id, depth: 0, overrideAccess: true })
  const delivered = state.notificationStatus === 'sent'
  return Response.json({
    ok: delivered,
    result,
    notificationStatus: state.notificationStatus,
    notificationAttempts: state.notificationAttempts ?? 0,
    error: delivered ? undefined : '通知仍未送达，请检查通知渠道配置或稍后由定时任务重试。',
  }, { status: delivered ? 200 : 502 })
}
