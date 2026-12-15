import { permanentRedirect } from 'next/navigation'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'School canteen IoT and kitchen transparency risk control',
  description: 'IoT and open-kitchen food-safety risk control for school canteens.',
}

export default async function Page() {
  permanentRedirect('/en/solutions/346')
}
