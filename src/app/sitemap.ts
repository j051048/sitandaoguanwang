import type { MetadataRoute } from 'next'
import { getCatalogSummary } from '@/lib/catalog'
import { categories, siteURL } from '@/lib/constants'
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const summary = await getCatalogSummary()
  // C02：CMS 短暂不可用时只提交固定入口，不让整个构建或站点地图失败；目录恢复后自动补全。
  const c = summary.status === 'unavailable' ? { ...summary, products: [], solutions: [], cases: [], articles: [], resources: [] } : summary
  // 只收录已有产品的分类，避免把空分类页提交给搜索引擎。
  const usedCategories = categories.filter(category => c.products.some(product => String(product.category) === category.slug))
  const indexPaths = ['', '/products', '/solutions', '/research', '/cases', '/insights', '/about', '/about/qualifications', '/contact', '/support', '/compare', '/privacy', '/terms']
  const detailPaths = [
    ...usedCategories.map(category => `/products/category/${category.slug}`),
    ...(['products', 'solutions', 'cases', 'articles'] as const).flatMap(type => c[type].map(doc => ({ path: `/${type === 'articles' ? 'insights' : type}/${doc.slug}`, updatedAt: doc.updatedAt }))),
  ]
  const lastModified = new Map(detailPaths
    .filter(p => typeof p !== 'string')
    .map(p => [(p as { path: string }).path, (p as { updatedAt?: string }).updatedAt] as const)
    .filter(([, updatedAt]) => typeof updatedAt === 'string' && Number.isFinite(Date.parse(updatedAt))))
  const allPaths = [...indexPaths, ...detailPaths.map(p => (typeof p === 'string' ? p : p.path))]
  return [
    // 中文站与英文站（/en 前缀）同时提交，两站内容已各自本地化
    ...allPaths.map(path => ({ url: siteURL() + path, ...(lastModified.has(path) ? { lastModified: new Date(lastModified.get(path)!) } : {}) })),
    ...allPaths.map(path => ({ url: `${siteURL()}/en${path}`, ...(lastModified.has(path) ? { lastModified: new Date(lastModified.get(path)!) } : {}) })),
  ]
}
