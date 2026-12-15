import Link from 'next/link'
import { spaqAboutNav, spaqBrand } from '@/lib/spaq-site'

export function AboutShell({
  active,
  title,
  children,
}: {
  active: string
  title: string
  children: React.ReactNode
}) {
  return (
    <div className="spq-container spq-about-layout">
      <aside className="spq-about-aside">
        <p className="spq-about-aside-kicker">ABOUT US</p>
        <p className="spq-about-aside-title">关于我们</p>
        <nav aria-label="关于我们">
          {spaqAboutNav.map(item => (
            <Link
              key={item.href}
              href={item.href}
              className={item.href === active ? 'is-active' : undefined}
              aria-current={item.href === active ? 'page' : undefined}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="spq-about-aside-contact">
          <p>服务热线</p>
          <a href={`tel:${spaqBrand.hotline}`}>{spaqBrand.hotline}</a>
          <span>{spaqBrand.hotlineNote}</span>
        </div>
      </aside>
      <article className="spq-about-article">
        <h1 className="spq-article-title">{title}</h1>
        {children}
      </article>
    </div>
  )
}
