import Link from 'next/link'
import { PageBanner } from '@/components/spaq/page-banner'
import {
  spaqCaseGroups,
  spaqCategories,
  spaqNews,
  spaqSolutionGroups,
} from '@/lib/spaq'
import { spaqMetadata } from '@/lib/spaq-meta'
import { spaqAboutNav, spaqBanner } from '@/lib/spaq-site'

export const metadata = spaqMetadata({
  title: '网站地图',
  description: '厦门斯坦道科学仪器股份有限公司网站地图，列出产品中心、解决方案、典型案例、公司新闻与关于我们等栏目。',
  path: '/sitemap',
})

export default function SitemapPage() {
  return (
    <>
      <PageBanner image={spaqBanner.legal} alt="网站地图" crumbs={[{ label: '网站地图' }]} />
      <div className="spq-page-content">
        <div className="spq-container">
          <h1 className="spq-sr-only">网站地图</h1>
          <div className="spq-sitemap">
            <section className="spq-sitemap-card">
              <h2>产品中心</h2>
              <ul>
                <li>
                  <Link href="/products">全部产品</Link>
                </li>
                {spaqCategories.map(category => (
                  <li key={category.slug}>
                    <Link href={`/products/category/${category.slug}`}>{category.label}</Link>
                  </li>
                ))}
              </ul>
            </section>

            <section className="spq-sitemap-card">
              <h2>解决方案</h2>
              <ul>
                <li>
                  <Link href="/solutions">全部解决方案</Link>
                </li>
                {spaqSolutionGroups.map(group => (
                  <li key={group.slug}>{group.label}</li>
                ))}
              </ul>
            </section>

            <section className="spq-sitemap-card">
              <h2>典型案例</h2>
              <ul>
                <li>
                  <Link href="/cases">全部案例</Link>
                </li>
                {spaqCaseGroups.map(group => (
                  <li key={group.slug}>
                    <Link href={`/cases?group=${group.slug}`}>{group.label}</Link>
                  </li>
                ))}
              </ul>
            </section>

            <section className="spq-sitemap-card">
              <h2>关于我们</h2>
              <ul>
                {spaqAboutNav.map(item => (
                  <li key={item.href}>
                    <Link href={item.href}>{item.label}</Link>
                  </li>
                ))}
                <li>
                  <Link href="/contact">联系我们</Link>
                </li>
                <li>
                  <Link href="/materials">资料下载</Link>
                </li>
              </ul>
            </section>

            <section className="spq-sitemap-card">
              <h2>公司新闻</h2>
              <ul>
                {spaqNews.map(item => (
                  <li key={item.id}>
                    <Link href={`/news/${item.id}`}>{item.title}</Link>
                  </li>
                ))}
              </ul>
            </section>

            <section className="spq-sitemap-card">
              <h2>其他页面</h2>
              <ul>
                <li>
                  <Link href="/search">站内搜索</Link>
                </li>
                <li>
                  <Link href="/legal">法律声明</Link>
                </li>
                <li>
                  <Link href="/privacy">隐私声明</Link>
                </li>
                <li>
                  <Link href="/links">友情连接</Link>
                </li>
              </ul>
            </section>
          </div>
        </div>
      </div>
    </>
  )
}
