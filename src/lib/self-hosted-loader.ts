'use client'

import type { ImageLoaderProps } from 'next/image'
import manifest from '../data/image-variants.json'

// Only exact, reviewed static assets. Preserve versioned uploads and unknown URLs verbatim.
export default function imageLoader({ src, width }: ImageLoaderProps) {
  const entry = manifest[src as keyof typeof manifest]
  const variant = entry?.variants?.find(([w]) => Number(w) >= width)
    ?? (src.startsWith('/images/school-sample-') ? entry?.variants?.at(-1) : undefined)
  return variant ? '/images/resized/' + variant[1] + '.webp' : src
}
