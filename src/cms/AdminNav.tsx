'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useNav } from '@payloadcms/ui'
import {
  BarChart3,
  BookOpen,
  Building2,
  CheckSquare2,
  ChevronRight,

  FileText,
  FlaskConical,
  FolderOpen,
  GalleryHorizontalEnd,
  Gauge,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  LayoutTemplate,
  LifeBuoy,
  Package,
  PanelsTopLeft,
  SearchCheck,
  Scale,
  Settings2,
  Sparkles,
  Tags,
  Users,
} from 'lucide-react'

type CountKey = 'products' | 'articles' | 'review' | 'inquiries'
type Counts = Record<CountKey, number>

const EMPTY_COUNTS: Counts = { products: 0, articles: 0, review: 0, inquiries: 0 }

const CONTENT_LINKS = [
  { href: '/admin/collections/products', label: '产品', icon: Package },
  { href: '/admin/collections/articles', label: '文章', icon: FileText },
  { href: '/admin/collections/solutions', label: '方案', icon: PanelsTopLeft },
  { href: '/admin/collections/cases', label: '案例', icon: FolderOpen },
  { href: '/admin/collections/home-highlights', label: '首页轮播', icon: GalleryHorizontalEnd },
  { href: '/admin/collections/resources', label: '资料下载', icon: BookOpen },

  { href: '/admin/collections/media', label: '图片与文件', icon: ImageIcon },
]

const PAGE_LINKS = [
  { href: '/admin/globals/home-page', label: '首页内容', icon: LayoutTemplate },
  { href: '/admin/globals/about-page', label: '关于我们页面', icon: Building2 },
  { href: '/admin/globals/research-page', label: '技术与研发页面', icon: FlaskConical },
  { href: '/admin/globals/support-page', label: '服务与支持页面', icon: LifeBuoy },
  { href: '/admin/globals/legal-pages', label: '法律与隐私', icon: Scale },
]

const CLIENT_LINKS = [
  { href: '/admin/inquiries', label: '客户咨询', icon: Inbox, count: 'inquiries' as CountKey },
  { href: '/admin/collections/leads', label: '跟进单', icon: Tags },
]

const GROWTH_LINKS = [
  { href: '/admin/seo', label: '网站体检', icon: SearchCheck },
  { href: '/admin/ai', label: '写稿助手', icon: Sparkles },
  { href: '/admin/analytics', label: '经营数据', icon: BarChart3 },
]

const SETTINGS_LINKS = [
  { href: '/admin/collections/users', label: '账号权限', icon: Users },
  { href: '/admin/globals/site-settings', label: '公司信息', icon: Settings2 },
  { href: '/admin/collections/knowledge', label: '公司资料库', icon: BookOpen },
  { href: '/admin/collections/audit-logs', label: '操作记录', icon: Gauge },
  { href: '/admin/collections/seo-audits', label: '体检记录', icon: BarChart3 },
]

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`)
}

async function getTotal(url: string): Promise<number> {
  const response = await fetch(url, { credentials: 'include', headers: { Accept: 'application/json' } })
  if (!response.ok) return 0
  const data = await response.json()
  return typeof data?.totalDocs === 'number' ? data.totalDocs : 0
}

export function AdminNav() {
  const pathname = usePathname()
  const { navOpen, setNavOpen } = useNav()
  const [counts, setCounts] = useState<Counts>(EMPTY_COUNTS)
  const [ready, setReady] = useState(true)

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const contentSlugs = ['solutions', 'products', 'cases', 'articles']
        const [products, articles, inquiries, ...reviews] = await Promise.all([
          getTotal('/api/products?limit=0&depth=0&draft=true'),
          getTotal('/api/articles?limit=0&depth=0&draft=true'),
          getTotal('/api/inquiries?limit=0&depth=0&where[status][equals]=new'),
          ...contentSlugs.map(slug => getTotal(`/api/${slug}?limit=0&depth=0&draft=true&where[reviewStatus][equals]=pending&where[_status][equals]=draft`)),
        ])
        if (!cancelled) {
          setCounts({
            products,
            articles,
            review: reviews.reduce((sum, value) => sum + value, 0),
            inquiries,
          })
          setReady(true)
        }
      } catch {
        if (!cancelled) setReady(false)
      }
    }
    void load()
    return () => { cancelled = true }
  }, [])

  return (
    <>
      <button
        type="button"
        className="zhz-admin-scrim"
        aria-label="关闭菜单"
        tabIndex={navOpen ? 0 : -1}
        onClick={() => setNavOpen(false)}
      />
      <aside className="nav zhz-admin-nav" aria-label="后台主导航">
      <Link className="zhz-admin-nav__brand" href="/admin">
        <img src="/icon.png" alt="" width={34} height={34} aria-hidden="true" />
        <span>
          <strong>斯坦道</strong>
          <small>内容运营中心</small>
        </span>
      </Link>

      <nav className="zhz-admin-nav__scroll">
        <Link className={`zhz-admin-nav__item${pathname === '/admin' ? ' is-active' : ''}`} href="/admin">
          <LayoutDashboard size={18} aria-hidden="true" />
          <span>工作台</span>
          <ChevronRight className="zhz-admin-nav__chevron" size={14} aria-hidden="true" />
        </Link>

        <p className="zhz-admin-nav__label">内容</p>
        {CONTENT_LINKS.map(({ href, label, icon: Icon }) => (
          <Link key={href} className={`zhz-admin-nav__item${isActive(pathname, href) ? ' is-active' : ''}`} href={href}>
            <Icon size={18} aria-hidden="true" />
            <span>{label}</span>
            {href.endsWith('/products') && counts.products > 0 && <em>{counts.products}</em>}
            {href.endsWith('/articles') && counts.articles > 0 && <em>{counts.articles}</em>}
            <ChevronRight className="zhz-admin-nav__chevron" size={14} aria-hidden="true" />
          </Link>
        ))}

        <p className="zhz-admin-nav__label">页面</p>
        {PAGE_LINKS.map(({ href, label, icon: Icon }) => (
          <Link key={href} className={`zhz-admin-nav__item${isActive(pathname, href) ? ' is-active' : ''}`} href={href}>
            <Icon size={18} aria-hidden="true" />
            <span>{label}</span>
            <ChevronRight className="zhz-admin-nav__chevron" size={14} aria-hidden="true" />
          </Link>
        ))}

        <p className="zhz-admin-nav__label">协作</p>
        <Link className={`zhz-admin-nav__item${isActive(pathname, '/admin/review') ? ' is-active' : ''}`} href="/admin/review">
          <CheckSquare2 size={18} aria-hidden="true" />
          <span>审核</span>
          {counts.review > 0 && <em>{counts.review}</em>}
          <ChevronRight className="zhz-admin-nav__chevron" size={14} aria-hidden="true" />
        </Link>
        {CLIENT_LINKS.map(({ href, label, icon: Icon, count }) => (
          <Link key={href} className={`zhz-admin-nav__item${isActive(pathname, href) ? ' is-active' : ''}`} href={href}>
            <Icon size={18} aria-hidden="true" />
            <span>{label}</span>
            {count && counts[count] > 0 && <em>{counts[count]}</em>}
            <ChevronRight className="zhz-admin-nav__chevron" size={14} aria-hidden="true" />
          </Link>
        ))}

        <p className="zhz-admin-nav__label">工具</p>
        {GROWTH_LINKS.map(({ href, label, icon: Icon }) => (
          <Link key={href} className={`zhz-admin-nav__item${isActive(pathname, href) ? ' is-active' : ''}`} href={href}>
            <Icon size={18} aria-hidden="true" />
            <span>{label}</span>
            <ChevronRight className="zhz-admin-nav__chevron" size={14} aria-hidden="true" />
          </Link>
        ))}
        {SETTINGS_LINKS.map(({ href, label, icon: Icon }) => (
          <Link key={href} className={`zhz-admin-nav__item${isActive(pathname, href) ? ' is-active' : ''}`} href={href}>
            <Icon size={18} aria-hidden="true" />
            <span>{label}</span>
            <ChevronRight className="zhz-admin-nav__chevron" size={14} aria-hidden="true" />
          </Link>
        ))}
      </nav>

      <div className="zhz-admin-nav__foot">
        <span className={`zhz-admin-nav__status${ready ? '' : ' is-warn'}`}>
          <i aria-hidden="true" />
          {ready ? '官网运行正常' : '部分数据未读取'}
        </span>
        <a href="/" target="_blank" rel="noopener noreferrer">访问官网首页 ↗</a>
      </div>
      </aside>
    </>
  )
}
