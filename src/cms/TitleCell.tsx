import type { DefaultServerCellComponentProps } from 'payload'

export function TitleCell({ cellData, collectionSlug, linkURL, rowData }: DefaultServerCellComponentProps) {
  const title = typeof cellData === 'string' ? cellData.trim() : ''
  const id = (rowData as { id?: number | string } | undefined)?.id
  const status = (rowData as { _status?: string } | undefined)?._status
  const href = linkURL || (id ? `/admin/collections/${collectionSlug}/${id}` : undefined)

  if (!title) {
    const empty = <span className="zhz-title-cell__empty">未命名{status === 'draft' ? '草稿' : '内容'}{id ? ` #${id}` : ''}</span>
    return href ? <a className="zhz-title-cell__link" href={href}>{empty}</a> : empty
  }

  const label = <span>{title}</span>
  if (!href) return label

  return (
    <a className="zhz-title-cell__link" href={href}>
      {label}
      <span className="zhz-title-cell__edit" aria-hidden="true">编辑</span>
    </a>
  )
}
