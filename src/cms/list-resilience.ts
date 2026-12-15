import { createHash } from 'node:crypto'
import type { Payload } from 'payload'

/**
 * The admin list view asks Payload for documents with `draft: true` and
 * `includeLockStatus: true` (see @payloadcms/next renderListView). When the
 * database is mid-migration, a column is missing, or the connection drops, that
 * query throws and Payload's ListView ends up rendering an empty 200 response —
 * which staff experience as a blank page.
 *
 * This wrapper catches only that specific admin-list query, records the failure
 * with a support code, and returns an empty page carrying a marker. The custom
 * list component (SafeListView) turns the marker into an actionable panel.
 *
 * Public pages, REST calls, and EditorHome's own queries keep their original
 * behavior so failures are never silently swallowed there.
 */
const ADMIN_LIST_COLLECTIONS = new Set([
  'articles',
  'products',
  'solutions',
  'cases',
  'resources',
  'media',
  'inquiries',
  'leads',
  'knowledge',
  'seo-audits',
  'audit-logs',
  'users',
])

type AdminListError = {
  code: string
  message: string
  at: string
}

type AdminListFindArgs = {
  collection?: string
  draft?: boolean
  includeLockStatus?: boolean
  limit?: number
  page?: number
  req?: { user?: unknown }
}

const INSTALLED = Symbol.for('zhz.admin-list-resilience')

export function installAdminListResilience(payload: Payload): void {
  const target = payload as Payload & { [INSTALLED]?: boolean }
  if (target[INSTALLED]) return
  target[INSTALLED] = true

  const originalFind = payload.find.bind(payload)

  payload.find = (async function resilientFind(args: AdminListFindArgs & Record<string, unknown>) {
    try {
      return await originalFind(args as never)
    } catch (error) {
      const isAdminList =
        args?.includeLockStatus === true &&
        args?.draft === true &&
        Boolean(args?.req?.user) &&
        typeof args?.collection === 'string' &&
        ADMIN_LIST_COLLECTIONS.has(args.collection)

      if (!isAdminList) throw error

      const message = error instanceof Error ? error.message : String(error)
      const at = new Date().toISOString()
      const code = createHash('sha256')
        .update(`${args.collection}:${message}:${at}`)
        .digest('hex')
        .slice(0, 8)
        .toUpperCase()

      payload.logger.error({
        err: error,
        msg: `[admin-list] ${args.collection} 列表数据加载失败（错误编号 ${code}）。页面已降级为可重试提示，未影响已保存内容。`,
      })

      const limit = typeof args.limit === 'number' ? args.limit : 10
      const page = typeof args.page === 'number' ? args.page : 1
      const loadError: AdminListError = {
        code,
        message: message.slice(0, 400),
        at,
      }

      return {
        docs: [],
        totalDocs: 0,
        limit,
        page,
        totalPages: 0,
        hasNextPage: false,
        hasPrevPage: false,
        nextPage: null,
        prevPage: null,
        pagingCounter: 0,
        __listLoadError: loadError,
      } as never
    }
  }) as typeof payload.find
}
