import type { Metadata } from 'next'
import { TermsPage } from '@/components/pages/terms-page'
import { pageMetadata } from '@/lib/metadata'

export const metadata: Metadata = pageMetadata(
  '服务条款',
  '厦门斯坦道科学仪器股份有限公司官网服务条款，说明网站使用、知识产权、免责声明与适用法律。',
  '/terms',
  undefined,
  'zh',
  { zh: '/terms', en: '/en/terms' },
)

export default function Terms() {
  return <TermsPage locale="zh" />
}
