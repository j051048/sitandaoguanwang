import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { localeHref } from '@/lib/i18n'

export default function NotFound() {
  return (
    <section className="error-section">
      <div className="container">
        <p className="eyebrow">404 / PAGE NOT FOUND</p>
        <h1>这个页面暂时不在这里。</h1>
        <p>链接可能已经更新，您可以回到首页，或前往产品中心继续浏览。</p>
        <div className="button-row">
          <Button asChild><Link href={localeHref('/', 'zh')}>返回首页 <ArrowRight size={17} /></Link></Button>
          <Button asChild variant="outline"><Link href={localeHref('/products', 'zh')}>浏览产品</Link></Button>
        </div>
      </div>
    </section>
  )
}
