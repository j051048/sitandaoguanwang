import { permanentRedirect } from 'next/navigation'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: '校园（物联网+明厨亮灶）食安风险监管',
  description: '面向校园食堂的“物联网+明厨亮灶”食品安全风险监管解决方案。',
}

export default async function Page() {
  permanentRedirect('/solutions/346')
}
