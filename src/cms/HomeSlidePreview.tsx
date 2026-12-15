'use client'

import { useEffect, useState } from 'react'
import { useDocumentInfo, useFormFields } from '@payloadcms/ui'

type MediaDoc = { id?: number; url?: string; sizes?: { card?: { url?: string } } }
type MediaValue = MediaDoc | number | null | { relationTo?: string; value?: MediaDoc | number }

export function HomeSlidePreview() {
  const { collectionSlug } = useDocumentInfo()
  const values = useFormFields(([fields]) => ({
    title: fields.title?.value as string | undefined,
    linkType: fields.linkType?.value,
    intro: fields.schoolIntro?.value as string | undefined,
    introEn: fields.schoolIntroEn?.value as string | undefined,
    image: fields.image?.value as MediaValue,
  }))
  const rawImage = values.image
  const relation = rawImage && typeof rawImage === 'object' && 'relationTo' in rawImage ? rawImage.value : rawImage
  const [fetched, setFetched] = useState<MediaDoc | null>(null)
  useEffect(() => {
    setFetched(null)
    if (!relation || typeof relation !== 'number') return
    let active = true
    void fetch(`/api/media/${relation}?depth=0`).then(res => res.json()).then(doc => { if (active) setFetched(doc) }).catch(() => {})
    return () => { active = false }
  }, [relation])
  const media = relation && typeof relation === 'object' ? relation as MediaDoc : fetched
  const src = media?.url || media?.sizes?.card?.url || ''
  if (collectionSlug !== 'home-highlights') return null

  return <section className="zhz-slide-preview" aria-label="首页轮播裁切预览">
    <div className="zhz-slide-preview__head">
      <div><p className="zhz-eyebrow">客户看到的样子</p><h2>首页轮播裁切</h2></div>
      {src ? <a href={src} target="_blank" rel="noreferrer">看原图 ↗</a> : <span className="zhz-slide-preview__missing">还没选图</span>}
    </div>
    <div className="zhz-slide-preview__grid">
      <figure className="zhz-slide-preview__desktop">
        <div className="zhz-slide-preview__media">{src ? <img src={src} alt="" /> : <span>上传后在这里预览</span>}</div>
        <figcaption><b>桌面 · 左侧 16:10</b><small>关键内容放在画面中央，检查两侧裁切。</small></figcaption>
      </figure>
      <figure className="zhz-slide-preview__mobile">
        <div className="zhz-slide-preview__media">{src ? <img src={src} alt="" /> : <span>手机预览</span>}</div>
        <figcaption><b>手机 · 整宽 16:10</b><small>先保证人脸、设备屏幕和操作台完整，再判断留白。</small></figcaption>
      </figure>
    </div>
    {values.linkType === 'school' && <details>
      <summary>预览校园专题简介（中英文）</summary>
      <p>{values.intro?.trim() || '中文沿用默认简介'}</p>
      <p lang="en">{values.introEn?.trim() || 'Default English introduction'}</p>
    </details>}
    <p className="zhz-slide-preview__title">{values.title || '轮播标题会显示在这里'}</p>
  </section>
}
