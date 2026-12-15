'use client'

import { useState } from 'react'
import type { SpaqImage } from '@/lib/spaq'

export function ProductGallery({ images, title }: { images: SpaqImage[]; title: string }) {
  const [active, setActive] = useState(0)
  if (images.length === 0) return null
  const current = images[Math.min(active, images.length - 1)] ?? images[0]

  return (
    <div className="spq-gallery">
      <div className="spq-gallery-main">
        <img src={current.src} alt={title} width={1000} height={750} />
      </div>
      {images.length > 1 ? (
        <div className="spq-gallery-thumbs" aria-label="产品图片">
          {images.map((image, index) => (
            <button
              key={image.src}
              type="button"
              aria-label={`查看第 ${index + 1} 张产品图`}
              aria-pressed={index === active}
              className={index === active ? 'is-active' : undefined}
              onClick={() => setActive(index)}
            >
              <img src={image.thumb} alt="" width={160} height={120} />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}
