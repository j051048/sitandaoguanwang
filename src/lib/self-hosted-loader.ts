'use client'

import type { ImageLoaderProps } from 'next/image'

// 自建部署不再依赖旧站的预生成图片变体：所有 /spaq 静态资源与上传图直接使用原地址。
export default function imageLoader({ src, width }: ImageLoaderProps) {
  void width
  return src
}
