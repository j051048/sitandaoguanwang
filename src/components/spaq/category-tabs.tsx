import Link from 'next/link'
import { spaqCategories } from '@/lib/spaq'

export function CategoryTabs({ active }: { active?: string }) {
  return (
    <nav className="spq-list-tabs" aria-label="产品分类">
      {spaqCategories.map(category => (
        <Link
          key={category.slug}
          href={`/products/category/${category.slug}`}
          className={category.slug === active ? 'is-active' : undefined}
          aria-current={category.slug === active ? 'page' : undefined}
        >
          {category.label}
        </Link>
      ))}
    </nav>
  )
}
