import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { localeHref } from '@/lib/i18n'

export default function NotFound() {
  return (
    <section className="error-section">
      <div className="container">
        <p className="eyebrow">404 / PAGE NOT FOUND</p>
        <h1>This page is not here.</h1>
        <p>The link may have changed. Return to the homepage or continue browsing the product catalogue.</p>
        <div className="button-row">
          <Button asChild><Link href={localeHref('/', 'en')}>Back to home <ArrowRight size={17} /></Link></Button>
          <Button asChild variant="outline"><Link href={localeHref('/products', 'en')}>Browse products</Link></Button>
        </div>
      </div>
    </section>
  )
}
