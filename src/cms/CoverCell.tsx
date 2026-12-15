import type { DefaultServerCellComponentProps } from 'payload'

type Media = { url?: string; filename?: string; sizes?: { thumbnail?: { url?: string }; card?: { url?: string } } }

export function CoverCell({ cellData, rowData }: DefaultServerCellComponentProps) {
  const media = typeof cellData === 'object' && cellData ? (cellData as Media) : null
  const legacy = (rowData as { imagePath?: string | null } | undefined)?.imagePath
  const src = media?.sizes?.thumbnail?.url || media?.sizes?.card?.url || media?.url || (typeof legacy === 'string' ? legacy : '')
  if (!src) return <span className="zhz-cover-cell__empty">未设置</span>
  return <span className="zhz-cover-cell"><img src={src} alt="" width={44} height={44} loading="lazy" /></span>
}
