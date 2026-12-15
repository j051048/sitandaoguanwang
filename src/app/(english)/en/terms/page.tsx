import type { Metadata } from 'next'
import { TermsPage } from '@/components/pages/terms-page'
import { pageMetadata } from '@/lib/metadata'

export const metadata: Metadata = pageMetadata(
  'Terms & Conditions',
  'Terms and conditions for the Standards website, covering use of the site, intellectual property, disclaimers and applicable law.',
  '/en/terms',
  undefined,
  'en',
  { zh: '/terms', en: '/en/terms' },
)

export default function Terms() {
  return <TermsPage locale="en" />
}
