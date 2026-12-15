import type { MetadataRoute } from 'next'
import { siteURL } from '@/lib/constants'
import { spaqCategories, spaqNews, spaqProducts, spaqSolutions } from '@/lib/spaq'

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteURL()
  const staticPaths = [
    '',
    '/products',
    '/solutions',
    '/cases',
    '/news',
    '/about',
    '/about/history',
    '/about/honors',
    '/about/services',
    '/contact',
    '/materials',
    '/legal',
    '/privacy',
    '/links',
    '/sitemap',
  ]
  const paths = [
    ...staticPaths,
    ...spaqCategories.map(category => `/products/category/${category.slug}`),
    ...spaqProducts.map(product => `/products/${product.id}`),
    ...spaqSolutions.map(solution => `/solutions/${solution.id}`),
    ...spaqNews.map(item => `/news/${item.id}`),
  ]
  return paths.map(path => ({ url: `${base}${path}` }))
}
