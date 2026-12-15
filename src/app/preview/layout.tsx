import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import './preview.css'

export const metadata: Metadata = {
  title: '内容预览 | 斯坦道内容中心',
  robots: { index: false, follow: false },
}

export default function PreviewLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  )
}
