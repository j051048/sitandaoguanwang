'use client'

import Link from 'next/link'
import { useState } from 'react'
import { ArrowRight, Fish, RadioTower, Ship, UtensilsCrossed, Waves } from 'lucide-react'

export interface HomeProductCard {
  id: string
  title: string
  coverThumb: string
}

export interface HomeProductCategory {
  slug: string
  label: string
  count: number
  products: HomeProductCard[]
}

function CategoryIcon({ slug }: { slug: string }) {
  if (slug === 'walk') return <Ship aria-hidden="true" size={18} />
  if (slug === 'in-situ') return <RadioTower aria-hidden="true" size={18} />
  if (slug === 'aquaculture') return <Fish aria-hidden="true" size={18} />
  if (slug === 'estuary') return <Waves aria-hidden="true" size={18} />
  return <UtensilsCrossed aria-hidden="true" size={18} />
}

export function HomeProductShowcase({ categories }: { categories: HomeProductCategory[] }) {
  const [activeSlug, setActiveSlug] = useState(categories[0]?.slug ?? '')
  const active = categories.find(category => category.slug === activeSlug) ?? categories[0]
  if (!active) return null

  return (
    <div className="spq-product-showcase">
      <div className="spq-cat-tabs" role="tablist" aria-label="产品分类">
        {categories.map(category => {
          const selected = category.slug === active.slug
          return (
            <button
              key={category.slug}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`spq-home-category-${category.slug}`}
              className={selected ? 'is-active' : undefined}
              onClick={() => setActiveSlug(category.slug)}
            >
              <CategoryIcon slug={category.slug} />
              <span>{category.label}</span>
            </button>
          )
        })}
      </div>

      <div
        id={`spq-home-category-${active.slug}`}
        role="tabpanel"
        className="spq-card-grid spq-card-grid--4 spq-product-showcase-grid"
      >
        {active.products.map(product => (
          <Link key={product.id} href={`/products/${product.id}`} className="spq-product-card">
            <div className="spq-product-card-image">
              <img src={product.coverThumb} alt={product.title} loading="lazy" width={640} height={480} />
            </div>
            <h3>{product.title}</h3>
            <span className="spq-card-more">
              查看产品 <ArrowRight aria-hidden="true" size={15} />
            </span>
          </Link>
        ))}
      </div>

      <div className="spq-showcase-foot">
        <Link href={`/products/category/${active.slug}`} className="spq-more-button">
          查看全部{active.label}（{active.count}）
          <ArrowRight aria-hidden="true" size={16} />
        </Link>
      </div>
    </div>
  )
}
