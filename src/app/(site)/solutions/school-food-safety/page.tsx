import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { getDetail } from '@/lib/catalog'
import { SolutionPage } from '@/components/pages/content-pages'

export const metadata: Metadata = {
  title: '校园（物联网+明厨亮灶）食安风险监管',
  description: '面向校园食堂的“物联网+明厨亮灶”食品安全风险监管解决方案。',
}

export default async function Page() {
  const solution = await getDetail('solutions', '346')
  if (!solution) notFound()
  return <SolutionPage solution={solution} locale="zh" />
}
