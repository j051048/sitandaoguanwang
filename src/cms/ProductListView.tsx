import Link from 'next/link'
import type { ListViewServerProps, Where } from 'payload'
import {
  ChevronLeft,
  ChevronRight,
  ImageOff,
  PackagePlus,
  Search,
  SlidersHorizontal,
} from 'lucide-react'
import { formatBeijingDateTime } from '../lib/admin-format'
import { DuplicateProduct } from './DuplicateProduct'

type ProductRow = {
  id: number | string
  title?: string
  model?: string
  category?: string
  _status?: string
  reviewStatus?: string
  updatedAt?: string
  imagePath?: string
  image?: { url?: string; alt?: string } | number | string | null
}

const PAGE_SIZE = 8
const basePath = '/admin/collections/products'

const TABS = [
  { key: 'all', label: '全部' },
  { key: 'published', label: '已发布' },
  { key: 'draft', label: '草稿' },
  { key: 'pending', label: '待审核' },
  { key: 'changes', label: '需修改' },
] as const

const CATEGORY_LABELS: Record<string, string> = {
  'digital-platforms': '数字监管平台',
  'rapid-testing': '快速检测设备',
  'online-analysis': '在线分析设备',
  spectroscopy: '光谱与质谱设备',
  laboratory: '实验室分析仪器',
  forensics: '执法取证装备',
  'smart-terminals': '智能监管终端',
  consumables: '试剂与耗材',
}

function statusOf(row: ProductRow) {
  if (row.reviewStatus === 'changes_requested') return { text: '需修改', tone: 'warn' }
  if (row.reviewStatus === 'pending') return { text: '待审核', tone: 'pending' }
  if (row._status === 'published') return { text: '已发布', tone: 'ok' }
  return { text: '草稿', tone: 'muted' }
}

function imageSrc(row: ProductRow) {
  const image = row.image
  if (image && typeof image === 'object' && image.url) return image.url
  return row.imagePath || ''
}

function hrefWith(params: Record<string, string | number | undefined>) {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== '') search.set(key, String(value))
  }
  const query = search.toString()
  return query ? `${basePath}?${query}` : basePath
}

export async function ProductListView(props: ListViewServerProps) {
  const params = (await Promise.resolve(props.searchParams || {})) as Record<string, string | string[] | undefined>
  const pick = (key: string) => {
    const value = params[key]
    return Array.isArray(value) ? value[0] : value
  }
  const tab = TABS.some(item => item.key === pick('tab')) ? String(pick('tab')) : 'all'
  const q = (pick('q') || '').trim()
  const category = (pick('category') || '').trim()
  const page = Math.max(1, Number(pick('page')) || 1)

  const filters: Where[] = []
  if (tab === 'published') filters.push({ _status: { equals: 'published' } })
  if (tab === 'draft') filters.push({ _status: { equals: 'draft' } })
  if (tab === 'pending') {
    filters.push({ _status: { equals: 'draft' } }, { reviewStatus: { equals: 'pending' } })
  }
  if (tab === 'changes') {
    filters.push({ _status: { equals: 'draft' } }, { reviewStatus: { equals: 'changes_requested' } })
  }
  if (category) filters.push({ category: { equals: category } })
  if (q) {
    filters.push({
      or: [
        { title: { like: q } },
        { model: { like: q } },
        { description: { like: q } },
      ],
    })
  }
  const where: Where | undefined = filters.length ? { and: filters } : undefined

  const [rowsResult, all, published, draft, pending, changes] = await Promise.all([
    props.payload.find({
      collection: 'products',
      draft: true,
      depth: 1,
      limit: PAGE_SIZE,
      page,
      sort: '-updatedAt',
      where,
      overrideAccess: false,
      user: props.user,
    }),
    props.payload.count({ collection: 'products', overrideAccess: false, user: props.user }),
    props.payload.count({ collection: 'products', where: { _status: { equals: 'published' } }, overrideAccess: false, user: props.user }),
    props.payload.count({ collection: 'products', where: { _status: { equals: 'draft' } }, overrideAccess: false, user: props.user }),
    props.payload.count({ collection: 'products', where: { and: [{ _status: { equals: 'draft' } }, { reviewStatus: { equals: 'pending' } }] }, overrideAccess: false, user: props.user }),
    props.payload.count({ collection: 'products', where: { and: [{ _status: { equals: 'draft' } }, { reviewStatus: { equals: 'changes_requested' } }] }, overrideAccess: false, user: props.user }),
  ])

  const counts = { all: all.totalDocs, published: published.totalDocs, draft: draft.totalDocs, pending: pending.totalDocs, changes: changes.totalDocs }
  const rows = rowsResult.docs as unknown as ProductRow[]
  const totalPages = Math.max(1, rowsResult.totalPages)

  return (
    <div className="zhz-admin-page zhz-products-page">
      <header className="zhz-admin-page__header">
        <div>
          <p className="zhz-admin-eyebrow">内容</p>
          <h1>产品</h1>
          <p className="zhz-admin-lead">管理官网在售与展示中的设备、平台。共 {counts.all} 款，按最近更新排序。</p>
        </div>
        <div className="zhz-admin-page__actions">
          <Link className="zhz-admin-btn zhz-admin-btn--primary" href="/admin/collections/products/create">
            <PackagePlus size={16} /> 新建产品
          </Link>
        </div>
      </header>

      <section className="zhz-admin-panel zhz-products-panel">
        <nav className="zhz-admin-tabs" aria-label="产品状态">
          {TABS.map(item => (
            <Link
              key={item.key}
              className={`zhz-admin-tab${tab === item.key ? ' is-active' : ''}`}
              href={hrefWith({ tab: item.key, q })}
            >
              {item.label} <span>{counts[item.key]}</span>
            </Link>
          ))}
        </nav>

        <form className="zhz-products-toolbar" action={basePath} method="get">
          <input type="hidden" name="tab" value={tab} />
          <label className="zhz-admin-search">
            <Search size={17} aria-hidden="true" />
            <span className="zhz-sr-only">搜索产品</span>
            <input name="q" defaultValue={q} placeholder="搜索产品名称、型号或检测对象" />
          </label>
          <div className="zhz-products-toolbar__right">
            <label className="zhz-admin-select">
              <span className="zhz-sr-only">产品分类</span>
              <select name="category" defaultValue="">
                <option value="">全部分类</option>
                {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </label>
            <button className="zhz-admin-btn zhz-admin-btn--quiet" type="submit">
              <SlidersHorizontal size={15} /> 筛选
            </button>
          </div>
        </form>

        {rows.length === 0 ? (
          <div className="zhz-admin-empty">
            <Search size={26} />
            <strong>没有找到符合条件的产品</strong>
            <p>换一个关键词或状态试试。</p>
          </div>
        ) : (
          <>
            <div className="zhz-products-table" role="table" aria-label="产品列表">
              <div className="zhz-products-table__head" role="row">
                <span role="columnheader">产品</span>
                <span role="columnheader">分类</span>
                <span role="columnheader">状态</span>
                <span role="columnheader">更新时间</span>
                <span role="columnheader">操作</span>
              </div>
              {rows.map(row => {
                const status = statusOf(row)
                const src = imageSrc(row)
                return (
                  <div className="zhz-products-row" role="row" key={row.id}>
                    <div className="zhz-products-row__product" role="cell">
                      <span className="zhz-products-row__thumb">
                        {src
                          ? <img src={src} alt="" loading="lazy" />
                          : <ImageOff size={20} aria-hidden="true" />}
                      </span>
                      <span className="zhz-products-row__copy">
                        <Link href={`${basePath}/${row.id}`}>{row.title || '未命名产品'}</Link>
                        <small>{row.model || '未填型号'}{row.model && row.category ? ' · ' : ''}{row.category ? (CATEGORY_LABELS[row.category] || row.category) : ''}</small>
                      </span>
                      <span className={`zhz-admin-status zhz-admin-status--${status.tone} zhz-products-row__status`}>{status.text}</span>
                    </div>
                    <div className="zhz-products-row__category" role="cell">{row.category ? (CATEGORY_LABELS[row.category] || row.category) : '—'}</div>
                    <div className="zhz-products-row__state" role="cell">
                      <span className={`zhz-admin-status zhz-admin-status--${status.tone}`}>{status.text}</span>
                    </div>
                    <div className="zhz-products-row__updated" role="cell">{row.updatedAt ? formatBeijingDateTime(row.updatedAt).replace(' ', ' ') : '—'}</div>
                    <div className="zhz-products-row__actions" role="cell">
                      <Link href={`${basePath}/${row.id}`}>编辑</Link>
                      <DuplicateProduct id={row.id} />
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="zhz-products-pagination">
              <span>共 {rowsResult.totalDocs} 条，当前显示 {rows.length} 条</span>
              <div>
                <Link
                  className={`zhz-page-btn${page <= 1 ? ' is-disabled' : ''}`}
                  aria-disabled={page <= 1}
                  href={hrefWith({ tab, q, page: Math.max(1, page - 1) })}
                >
                  <ChevronLeft size={15} /> 上一页
                </Link>
                {Array.from({ length: totalPages }, (_, index) => index + 1).slice(0, 7).map(number => (
                  <Link
                    key={number}
                    className={`zhz-page-btn${page === number ? ' is-active' : ''}`}
                    href={hrefWith({ tab, q, page: number })}
                  >
                    {number}
                  </Link>
                ))}
                <Link
                  className={`zhz-page-btn${page >= totalPages ? ' is-disabled' : ''}`}
                  aria-disabled={page >= totalPages}
                  href={hrefWith({ tab, q, page: Math.min(totalPages, page + 1) })}
                >
                  下一页 <ChevronRight size={15} />
                </Link>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  )
}
