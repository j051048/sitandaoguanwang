import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { getDetail } from '@/lib/catalog'
import { SolutionPage } from '@/components/pages/content-pages'

export const metadata: Metadata = {
  title: 'School canteen IoT and kitchen transparency risk control',
  description: 'IoT and open-kitchen food-safety risk control for school canteens.',
}

export default async function Page() {
  const solution = await getDetail('solutions', '346')
  if (!solution) notFound()
  return <SolutionPage solution={solution} locale="en" />
}
