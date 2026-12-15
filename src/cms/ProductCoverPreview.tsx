'use client'

import { useDocumentInfo, useFormFields } from '@payloadcms/ui'

type MediaValue = { url?: string; filename?: string; sizes?: { card?: { url?: string }; detail?: { url?: string } } } | number | null

export function ProductCoverPreview() {
  const { id, collectionSlug } = useDocumentInfo()
  const values = useFormFields(([fields]) => ({
    title: fields.title?.value as string | undefined,
    model: fields.model?.value as string | undefined,
    image: fields.image?.value as MediaValue,
    imagePath: fields.imagePath?.value as string | undefined,
  }))
  const media = typeof values.image === 'object' && values.image ? values.image : null
  const src = media?.sizes?.card?.url || media?.url || values.imagePath || ''
  const detailSrc = media?.sizes?.detail?.url || media?.url || values.imagePath || ''
  if (!id || collectionSlug !== 'products') return null

  return <section className="zhz-cover-preview" aria-label="官网封面预览">
    <div className="zhz-cover-preview__head">
      <div><p className="zhz-eyebrow">客户看到的样子</p><h2>封面图实时预览</h2></div>
      {src ? <a href={src} target="_blank" rel="noreferrer">看大图 ↗</a> : <span className="zhz-cover-preview__missing">还没选封面图</span>}
    </div>
    <div className="zhz-cover-preview__grid">
      <figure className="zhz-cover-preview__card">
        <div className="zhz-cover-preview__media">{src ? <img src={src} alt="" /> : <span>还没传图</span>}</div>
        <figcaption><b>{values.title || '产品名称'}</b><small>{values.model || '型号'} · 列表小图效果</small></figcaption>
      </figure>
      <figure className="zhz-cover-preview__detail">
        <div className="zhz-cover-preview__media">{detailSrc ? <img src={detailSrc} alt="" /> : <span>还没传图</span>}</div>
        <figcaption><b>详情页大图效果</b><small>建议用纯白底清晰产品照，发布后客户就能看到新图。</small></figcaption>
      </figure>
    </div>
  </section>
}
