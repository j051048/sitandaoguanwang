'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Monitor, Smartphone } from 'lucide-react'
import { BackToWorkbench } from './BackToWorkbench'

type PreviewSection = { heading?: string; text?: string }
type PreviewParameter = { label?: string; value?: string }
type PreviewImage = { url?: string; alt?: string }

const CATEGORY_LABELS: Record<string, string> = {
  company: '公司动态',
  technology: '技术洞察',
  industry: '行业观察',
  'digital-platforms': '数字监管平台',
  'rapid-testing': '快速检测设备',
  'online-analysis': '在线分析设备',
  spectroscopy: '光谱与质谱设备',
  laboratory: '实验室分析仪器',
  forensics: '执法取证装备',
  'smart-terminals': '智能监管终端',
  consumables: '试剂与耗材',
}

export type PreviewDoc = {
  id: number | string
  title?: string
  description?: string
  image?: PreviewImage | number | null
  imagePath?: string
  sections?: PreviewSection[]
  parameters?: PreviewParameter[]
  model?: string
  category?: string
  sourceUrl?: string
  updatedAt?: string
}

type Props = {
  collection: string
  label: string
  doc: PreviewDoc
  isPublished: boolean
  updatedLabel: string
  editHref: string
}

export function PreviewCanvas({ collection, label, doc, isPublished, updatedLabel, editHref }: Props) {
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop')
  const image = doc.image && typeof doc.image === 'object' ? doc.image.url : undefined
  const cover = image || doc.imagePath
  const sections = Array.isArray(doc.sections) ? doc.sections : []
  const parameters = Array.isArray(doc.parameters) ? doc.parameters.filter(item => item?.label && item?.value) : []

  return (
    <div className="zhz-preview">
      <header className="zhz-preview__bar">
        <div className="zhz-preview__brand">
          <img src="/icon.png" alt="" width={28} height={28} aria-hidden="true" />
          <span><strong>斯坦道内容中心</strong><small>草稿预览</small></span>
        </div>
        <div className="zhz-preview__device" role="group" aria-label="预览尺寸">
          <button type="button" className={device === 'desktop' ? 'is-active' : ''} onClick={() => setDevice('desktop')} aria-pressed={device === 'desktop'}>
            <Monitor size={16} /> 桌面
          </button>
          <button type="button" className={device === 'mobile' ? 'is-active' : ''} onClick={() => setDevice('mobile')} aria-pressed={device === 'mobile'}>
            <Smartphone size={16} /> 手机
          </button>
        </div>
        <nav className="zhz-preview__actions" aria-label="后台导航">
          <Link className="zhz-preview__back" href={editHref}><ArrowLeft size={16} aria-hidden="true" /> 返回编辑</Link>
          <BackToWorkbench className="zhz-preview__back" />
        </nav>
      </header>

      <div className={`zhz-preview__stage is-${device}`}>
        <div className="zhz-preview__window">
          <div className="zhz-preview__notice">
            <span className={isPublished ? 'is-live' : ''}>{isPublished ? '已发布版本预览' : '未发布草稿'}</span>
            <span>最后保存：{updatedLabel}</span>
          </div>
          <article className={`zhz-preview__article zhz-preview__article--${collection}`}>
            <p className="zhz-preview__eyebrow">{label}</p>
            <h1>{doc.title || '未命名内容'}</h1>
            {doc.description && <p className="zhz-preview__lead">{doc.description}</p>}
            <p className="zhz-preview__meta">
              {doc.model && <span>型号 {doc.model}</span>}
              {doc.category && <span>{CATEGORY_LABELS[doc.category] || doc.category}</span>}
              <span>{updatedLabel}</span>
            </p>
            {cover ? (
              <img className="zhz-preview__cover" src={cover} alt={doc.title || ''} />
            ) : (
              <div className="zhz-preview__cover zhz-preview__cover--empty">尚未选择封面图片</div>
            )}
            {parameters.length > 0 && (
              <table className="zhz-preview__table">
                <tbody>
                  {parameters.map((item, index) => (
                    <tr key={`${item.label}-${index}`}><th>{item.label}</th><td>{item.value}</td></tr>
                  ))}
                </tbody>
              </table>
            )}
            {sections.length > 0 ? sections.map((section, index) => (
              <section key={index}>
                {section.heading && <h2>{section.heading}</h2>}
                {section.text && <p>{section.text}</p>}
              </section>
            )) : <p className="zhz-preview__empty">正文还没有内容。</p>}
            {doc.sourceUrl && <p className="zhz-preview__source">来源链接：{doc.sourceUrl}</p>}
          </article>
          <footer className="zhz-preview__footer">这是后台预览。未发布的修改不会出现在官网，发布后才会替换线上版本。</footer>
        </div>
      </div>
    </div>
  )
}
