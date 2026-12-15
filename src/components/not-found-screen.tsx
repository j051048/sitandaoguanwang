import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { localeHref, type Locale } from '@/lib/i18n'

export function NotFoundScreen({ locale }: { locale: Locale }) {
  const en = locale === 'en'
  return (
    <section className="error-section">
      <div className="container">
        <p className="eyebrow">404 / PAGE NOT FOUND</p>
        <h1>{en ? 'This page is not here.' : '这个页面暂时不在这里。'}</h1>
        <p>{en ? 'The link may have changed. Return to the homepage or continue browsing the product catalogue.' : '链接可能已经更新，您可以回到首页，或前往产品中心继续浏览。'}</p>
        <div className="button-row">
          <Button asChild><Link href={localeHref('/', locale)}>{en ? 'Back to home' : '返回首页'} <ArrowRight size={17} /></Link></Button>
          <Button asChild variant="outline"><Link href={localeHref('/products', locale)}>{en ? 'Browse products' : '浏览产品'}</Link></Button>
        </div>
      </div>
    </section>
  )
}
