'use client'

import Link from 'next/link'
import { useState } from 'react'
import { ArrowRight } from 'lucide-react'

export interface ProductListCard {
  id: string
  title: string
  summary: string
  coverThumb: string
}

export interface ProductSubcategoryFilter {
  lcid: number
  label: string
  ids: string[]
}

export function ProductBrowser({
  products,
  subcategories = [],
}: {
  products: ProductListCard[]
  subcategories?: ProductSubcategoryFilter[]
}) {
  const [activeLcid, setActiveLcid] = useState<number | null>(null)
  const activeSubcategory = subcategories.find(item => item.lcid === activeLcid) ?? null
  const visible = activeSubcategory
    ? products.filter(product => activeSubcategory.ids.includes(product.id))
    : products

  return (
    <div className="spq-product-browser">
      {subcategories.length > 0 ? (
        <div className="spq-subcategory-tabs" role="group" aria-label="食品检测系列">
          <button
            type="button"
            aria-pressed={activeLcid === null}
            className={activeLcid === null ? 'is-active' : undefined}
            onClick={() => setActiveLcid(null)}
          >
            全部系列
          </button>
          {subcategories.map(item => (
            <button
              key={item.lcid}
              type="button"
              aria-pressed={activeLcid === item.lcid}
              className={activeLcid === item.lcid ? 'is-active' : undefined}
              onClick={() => setActiveLcid(item.lcid)}
            >
              {item.label}
            </button>
          ))}
        </div>
      ) : null}

      <p className="spq-result-count">
        共 <strong>{visible.length}</strong> 款产品
      </p>

      {visible.length === 0 ? (
        <p className="spq-empty">该系列暂无产品，敬请期待。</p>
      ) : (
        <div className="spq-card-grid spq-card-grid--3">
          {visible.map(product => (
            <Link key={product.id} href={`/products/${product.id}`} className="spq-product-card">
              <div className="spq-product-card-image">
                <img src={product.coverThumb} alt={product.title} loading="lazy" width={640} height={480} />
              </div>
              <div className="spq-product-card-copy">
                <h2>{product.title}</h2>
                <p>{product.summary}</p>
                <span className="spq-card-more">
                  查看详细 <ArrowRight aria-hidden="true" size={15} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
