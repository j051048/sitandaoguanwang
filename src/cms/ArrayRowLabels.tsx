'use client'

import { useRowLabel } from '@payloadcms/ui'

function clip(value: unknown, max = 26) {
  if (typeof value !== 'string') return ''
  const text = value.replace(/\s+/g, ' ').trim()
  return text.length > max ? `${text.slice(0, max)}…` : text
}

function rowIndex(rowNumber: number | undefined) {
  return (rowNumber ?? 0) + 1
}

export function TextItemRowLabel() {
  const { data, rowNumber } = useRowLabel<{ text?: string }>()
  const summary = clip(data?.text, 30)
  return <span>{summary ? `第 ${rowIndex(rowNumber)} 条 · ${summary}` : `第 ${rowIndex(rowNumber)} 条（点击填写）`}</span>
}

export function ParamRowLabel() {
  const { data, rowNumber } = useRowLabel<{ label?: string; value?: string }>()
  const label = clip(data?.label, 14)
  const value = clip(data?.value, 22)
  const text = label && value ? `${label}：${value}` : label || value
  return <span>{text ? `第 ${rowIndex(rowNumber)} 项 · ${text}` : `第 ${rowIndex(rowNumber)} 项参数（点击填写）`}</span>
}

export function SectionRowLabel() {
  const { data, rowNumber } = useRowLabel<{ heading?: string; text?: string }>()
  const heading = clip(data?.heading, 24)
  const body = clip(data?.text, 24)
  const summary = heading || body
  return <span>{summary ? `第 ${rowIndex(rowNumber)} 段 · ${summary}` : `第 ${rowIndex(rowNumber)} 段正文（点击填写）`}</span>
}

export function GalleryRowLabel() {
  const { data, rowNumber } = useRowLabel<{ caption?: string }>()
  const caption = clip(data?.caption, 26)
  return <span>{caption ? `第 ${rowIndex(rowNumber)} 张 · ${caption}` : `第 ${rowIndex(rowNumber)} 张现场照片`}</span>
}

export function MediaItemRowLabel() {
  const { data, rowNumber } = useRowLabel<{ label?: string }>()
  const label = clip(data?.label, 26)
  return <span>{label ? `第 ${rowIndex(rowNumber)} 张 · ${label}` : `第 ${rowIndex(rowNumber)} 张（点击选择图片）`}</span>
}
