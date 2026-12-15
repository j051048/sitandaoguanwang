'use client'

import { useDocumentInfo } from '@payloadcms/ui'
import { Download, ImageIcon } from 'lucide-react'
import { archiveSummary, formatBytes, type ArchiveDoc } from '@/lib/media-size-format'

type MediaDoc = ArchiveDoc & { id?: number; filename?: string }

/** A04：让编辑一眼看到“原件多大、公开图多大、省了多少”，并能取回原件。 */
export function MediaSizes() {
  const info = useDocumentInfo() as { id?: number; savedDocumentData?: MediaDoc }
  const doc = info.savedDocumentData
  if (!doc?.id) return null
  const summary = archiveSummary(doc)
  const archived = summary.archived
  return (
    <div className="zhz-media-sizes">
      <p className="zhz-media-sizes__title"><ImageIcon size={14} aria-hidden="true" /> 文件大小与原件</p>
      <ul>
        {summary.lines.map(line => (
          <li key={line.label}>
            <span>{line.label}</span>
            <strong>{line.value}</strong>
          </li>
        ))}
      </ul>
      {summary.saving !== null && <p className="zhz-media-sizes__hint">公开图比原件小 {summary.saving}%，页面只会加载压缩后的版本。</p>}
      {archived && doc.originalBytes ? (
        <>
          <a className="zhz-media-sizes__download" href={`/api/media/original/${doc.id}`} download>
            <Download size={14} aria-hidden="true" /> 下载原件（{formatBytes(doc.originalBytes)}）
          </a>
          <p className="zhz-media-sizes__checksum">校验值 SHA-256：{summary.checksum}…（替换素材后可用于核对原件是否被改动）</p>
        </>
      ) : (
        <p className="zhz-media-sizes__checksum">这份素材没有存档原件。旧素材或客户端直传时只保留处理后的公开图，正文展示不受影响。</p>
      )}
    </div>
  )
}
