import type { Metadata } from 'next'
import { NotFoundScreen } from '@/components/not-found-screen'

export const metadata: Metadata = { title: { absolute: 'Page not found | Standards' } }

export default function NotFound() {
  return <NotFoundScreen locale="en" />
}
