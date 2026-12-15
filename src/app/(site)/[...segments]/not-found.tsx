import type { Metadata } from 'next'
import { NotFoundScreen } from '@/components/not-found-screen'

export const metadata: Metadata = { title: { absolute: '页面未找到 | 斯坦道科学仪器' } }

export default function NotFound() {
  return <NotFoundScreen locale="zh" />
}
