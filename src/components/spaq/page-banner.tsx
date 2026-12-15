import Link from 'next/link'
import { ChevronRight, Home } from 'lucide-react'

export interface SpaqCrumb {
  label: string
  href?: string
}

export function PageBanner({
  image,
  alt,
  crumbs,
}: {
  image: string
  alt: string
  crumbs: SpaqCrumb[]
}) {
  return (
    <>
      <section className="spq-page-banner" aria-label={alt}>
        <img src={image} alt={alt} width={1920} height={350} />
      </section>
      <nav className="spq-breadcrumb" aria-label="面包屑导航">
        <ol>
          <li>
            <Link href="/">
              <Home aria-hidden="true" size={15} />
              首页
            </Link>
          </li>
          {crumbs.map((crumb, index) => (
            <li key={`${crumb.label}-${index}`}>
              <ChevronRight aria-hidden="true" size={13} />
              {crumb.href ? <Link href={crumb.href}>{crumb.label}</Link> : <span>{crumb.label}</span>}
            </li>
          ))}
        </ol>
      </nav>
    </>
  )
}
