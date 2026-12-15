/**
 * A04：素材大小的纯展示逻辑（可同时用于后台组件与服务端测试，不碰文件系统）。
 */
export function formatBytes(bytes: number | null | undefined) {
  if (!bytes || bytes <= 0) return '—'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

export function sizeSaving(original: number | null | undefined, published: number | null | undefined) {
  if (!original || !published || original <= 0 || published >= original) return null
  return Math.round((1 - published / original) * 100)
}

export type ArchiveDoc = {
  originalBytes?: number | null
  originalSha256?: string | null
  originalArchive?: string | null
  filesize?: number | null
  sizes?: { card?: { filesize?: number | null } | null } | null
}

/** 后台展示用的归档摘要；旧素材没有归档时如实写明，不美化。 */
export function archiveSummary(doc: ArchiveDoc) {
  const card = doc.sizes?.card?.filesize ?? null
  return {
    archived: doc.originalArchive === 'archived' && Boolean(doc.originalSha256),
    checksum: doc.originalSha256 ? doc.originalSha256.slice(0, 16) : null,
    lines: [
      { label: '原件（受控存档）', value: doc.originalArchive === 'archived' ? formatBytes(doc.originalBytes) : '没有存档原件（旧素材或客户端直传）' },
      { label: '公开文件', value: formatBytes(doc.filesize) },
      { label: '卡片图 720×540', value: formatBytes(card) },
    ],
    saving: sizeSaving(doc.originalBytes, doc.filesize),
  }
}
