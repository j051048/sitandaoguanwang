/**
 * A03：双人编辑冲突的客户端状态。
 *
 * 每个标签页只记得“我打开这份稿件时它的最后更新时间”，所有保存都带上这个版本。
 * 服务器发现版本落后时返回 409；此时本页保留用户输入，并把这份稿件的版本锁在旧值上，
 * 直到用户确认要以自己的内容覆盖（或刷新页面重新读取）。这样旧窗口的延迟保存和
 * 自动保存都不会在无提示的情况下盖掉别人的修改。
 */
export const draftVersions = new Map<string, string>()
export const conflictedDrafts = new Set<string>()

const listeners = new Set<() => void>()

function emit() {
  for (const listener of listeners) listener()
}

export function subscribeDraftVersions(listener: () => void) {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}

/** `GET /api/products/12?draft=true` 与保存用的 PATCH 视为同一份稿件。 */
export function documentPath(url: URL) {
  return url.pathname
}

export function isDocumentMutation(method: string) {
  return method === 'PATCH' || method === 'POST'
}

/** 保存成功后，用服务器返回的新版本推进本页的版本号。 */
export function versionFromResponse(body: unknown): string | null {
  if (!body || typeof body !== 'object') return null
  const record = body as Record<string, unknown>
  const doc = (record.doc && typeof record.doc === 'object') ? record.doc as Record<string, unknown> : record
  const updatedAt = doc.updatedAt
  return typeof updatedAt === 'string' && updatedAt ? updatedAt : null
}

export function recordSavedVersion(path: string, body: unknown) {
  const version = versionFromResponse(body)
  if (!version) return
  // A save that just succeeded is by definition no longer in conflict.
  conflictedDrafts.delete(path)
  draftVersions.set(path, version)
  emit()
}

export function markConflict(path: string) {
  conflictedDrafts.add(path)
  emit()
}

export function releaseConflict(path: string, version: string) {
  conflictedDrafts.delete(path)
  draftVersions.set(path, version)
  emit()
}

/**
 * 只有确实知道打开时的版本时才附带版本头。
 *
 * 冲突期间仍然带旧版本号：手动保存会被服务器再次拒绝（409），而不是无提示地覆盖；
 * 自动保存由 `shouldBlockAutosave` 直接拦住，不再发请求。
 */
export function versionHeader(path: string, method: string): string | undefined {
  if (!isDocumentMutation(method)) return undefined
  return draftVersions.get(path)
}

/**
 * 409 之后的提示只做本地判断：真正的版本比对由服务器完成。
 * 冲突期间自动保存不再发往服务器，避免反复覆盖尝试。
 */
export function shouldBlockAutosave(path: string, autosave: boolean) {
  return autosave && conflictedDrafts.has(path)
}
