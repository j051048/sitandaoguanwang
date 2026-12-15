import type { Metadata } from 'next'
import { NotFoundScreen } from '@/components/not-found-screen'

export const metadata: Metadata = { title: { absolute: 'Page not found | ZHZ Tech' } }

export default function NotFound() {
  return <NotFoundScreen locale="en" />
}
