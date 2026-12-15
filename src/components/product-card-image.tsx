'use client'

import Image from 'next/image'
import { ImageOff } from 'lucide-react'
import { useState } from 'react'

export function ProductCardImage({ src, title, placeholder, sizes = '(max-width: 1000px) 50vw, 30vw', priority = false }: { src: string; title: string; placeholder: string; sizes?: string; priority?: boolean }) {
  const [failedSource, setFailedSource] = useState<string>()
  if (!src || src === failedSource) {
    return <span className="product-image-placeholder"><ImageOff size={23} aria-hidden="true" />{placeholder}</span>
  }
  return <Image src={src} alt={title} fill sizes={sizes} preload={priority} onError={() => setFailedSource(src)} />
}
