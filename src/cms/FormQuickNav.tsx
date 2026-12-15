'use client'

import { useEffect, useState } from 'react'
import { useDocumentInfo } from '@payloadcms/ui'
import { ListTree } from 'lucide-react'

type Section = { id: string; label: string }

const COMMON: Section[] = [
  { id: 'title', label: '标题' },
  { id: 'description', label: '一句话简介' },
  { id: 'image', label: '封面图片' },
]

const BY_COLLECTION: Record<string, Section[]> = {
  articles: [
    ...COMMON,
    { id: 'category', label: '分类与日期' },
    { id: 'sections', label: '文章正文' },
    { id: 'featured', label: '发布设置' },
  ],
  products: [
    ...COMMON,
    { id: 'model', label: '型号与分类' },
    { id: 'parameters', label: '技术参数' },
    { id: 'sections', label: '产品详情' },
  ],
  solutions: [
    ...COMMON,
    { id: 'sections', label: '方案正文' },
    { id: 'featured', label: '发布设置' },
  ],
  cases: [
    ...COMMON,
    { id: 'sections', label: '案例正文' },
    { id: 'gallery', label: '现场照片' },
    { id: 'featured', label: '发布设置' },
  ],
  resources: [
    { id: 'title', label: '标题' },
    { id: 'file', label: '下载文件' },
    { id: 'description', label: '一句话简介' },
    { id: 'image', label: '封面图片' },
  ],
}

export function FormQuickNav() {
  const { collectionSlug } = useDocumentInfo()
  const [available, setAvailable] = useState<Section[]>([])

  useEffect(() => {
    const sections = BY_COLLECTION[collectionSlug || ''] || COMMON
    const timer = window.setTimeout(() => {
      setAvailable(sections.filter(section => document.getElementById(`field-${section.id}`)))
    }, 500)
    return () => window.clearTimeout(timer)
  }, [collectionSlug])

  if (available.length < 2) return null

  const jump = (id: string) => {
    const target = document.getElementById(`field-${id}`)
    if (!target) return
    target.scrollIntoView({ behavior: 'smooth', block: 'center' })
    const focusable = target.querySelector<HTMLElement>('input, textarea, select, [contenteditable="true"]')
    if (focusable) window.setTimeout(() => focusable.focus({ preventScroll: true }), 260)
  }

  return (
    <nav className="zhz-form-nav" aria-label="编辑表单快速定位">
      <span className="zhz-form-nav__label"><ListTree size={14} aria-hidden="true" />快速定位</span>
      {available.map(section => (
        <button key={section.id} type="button" onClick={() => jump(section.id)} className="zhz-form-nav__item">
          {section.label}
        </button>
      ))}
    </nav>
  )
}
