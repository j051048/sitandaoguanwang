import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { existsSync, readFileSync } from 'node:fs'

const root = fileURLToPath(new URL('../', import.meta.url))
const publicDir = path.join(root, 'public')
const dataDir = path.join(root, 'src/data/spaq')
const richImageDimensions = JSON.parse(readFileSync(path.join(root, 'src/lib/rich-image-dimensions.json'), 'utf8')) as Record<string, number[]>

type NamedAsset = { src?: string; thumb?: string; desktop?: string; mobile?: string }
type Category = { slug: string; label: string; ids: string[]; subcategories: string[] }
type Product = { id: string; title: string; category: string; summary: string; cover: string; coverThumb: string; introHtml: string; contentHtml: string; gallery?: NamedAsset[] }
type ContentDocument = { id: string; title: string; groupSlug: string; summary: string; cover: string; coverThumb: string; contentHtml: string }
type News = { id: string; title: string; date: string; summary: string; cover: string; coverThumb: string; contentHtml: string }
type Material = { slug: string; title: string; description: string; file: string; fileLabel: string; size: string; images?: NamedAsset[] }
type HomeBanner = { desktop: string; mobile: string; href: string; alt: string }

const errors: string[] = []
const checkedAssets = new Set<string>()
const error = (message: string) => errors.push(message)

function readJson<T>(name: string, raw: string): T {
  try {
    return JSON.parse(raw) as T
  } catch {
    error(`${name}: 不是合法 JSON`)
    return undefined as T
  }
}

function readRaw(name: string) {
  const raw = readFileSync(path.join(dataDir, `${name}.json`), 'utf8')
  if (/中合众|zhz-tech|\/images\//i.test(raw)) error(`${name}.json: 仍包含旧站内容或资源路径`)
  return raw
}

const categories = readJson<Category[]>('categories', readRaw('categories')) || []
const products = readJson<Product[]>('products', readRaw('products')) || []
const solutions = readJson<ContentDocument[]>('solutions', readRaw('solutions')) || []
const cases = readJson<ContentDocument[]>('cases', readRaw('cases')) || []
const news = readJson<News[]>('news', readRaw('news')) || []
const materials = readJson<{ documents: Material[] }>('materials', readRaw('materials')) || { documents: [] }
const home = readJson<{ banners: HomeBanner[] }>('home', readRaw('home')) || { banners: [] }
const site = readJson<{ counts: { products: number; solutions: number; cases: number; news: number }; latestNewsDate: string }>('site', readRaw('site')) || { counts: { products: 0, solutions: 0, cases: 0, news: 0 }, latestNewsDate: '' }

function checkAsset(value: unknown, location: string) {
  if (typeof value !== 'string' || !value.startsWith('/spaq/') || /[?#\\\s]/.test(value) || value.includes('..')) {
    error(`${location}: 资源必须位于 /spaq/ 下（${String(value)}）`)
    return
  }
  if (!existsSync(path.join(publicDir, value))) error(`${location}: 资源不存在（${value}）`)
  checkedAssets.add(value)
}

function checkHtmlImages(html: unknown, location: string) {
  if (typeof html !== 'string') return
  for (const match of html.matchAll(/<img\b[^>]*\bsrc=["']([^"']+)["']/gi)) {
    checkAsset(match[1], location)
    const size = richImageDimensions[match[1]]
    if (!Array.isArray(size) || size.length !== 2 || size.some(value => !Number.isInteger(value) || value <= 0)) {
      error(`${location}: 富文本图片缺少尺寸（${match[1]}）`)
    }
  }
}

function checkRequired(value: unknown, location: string) {
  if (typeof value !== 'string' || !value.trim()) error(`${location}: 缺少必填内容`)
}

function checkIds(documents: Array<{ id: string }>, name: string) {
  const seen = new Set<string>()
  for (const doc of documents) {
    if (!/^\d+$/.test(String(doc.id))) error(`${name}: 存在非数字 id（${String(doc.id)}）`)
    if (seen.has(doc.id)) error(`${name}: id 重复（${doc.id}）`)
    seen.add(doc.id)
  }
}

const categorySlugs = new Set(categories.map(category => category.slug))
if (categories.length !== 4) error(`categories: 期望 4 个分类，实际 ${categories.length}`)
const retiredProductIds = ['331', '329', '330', '328', '327', '326', '322', '431', '296', '11']
const retiredSolutionIds = ['345', '343', '334', '335', '339', '333', '332', '337']
const retiredCaseIds = ['393', '394', '349', '348', '284', '289', '290', '288', '283', '23', '293', '292', '291', '321', '287', '286', '285', '24', '201']
for (const id of retiredProductIds) if (products.some(item => item.id === id)) error(`products: 已下架产品仍在数据中（${id}）`)
for (const id of retiredSolutionIds) if (solutions.some(item => item.id === id)) error(`solutions: 已下架方案仍在数据中（${id}）`)
for (const id of retiredCaseIds) if (cases.some(item => item.id === id)) error(`cases: 已下架案例仍在数据中（${id}）`)
if (!products.some(item => item.id === '422')) error('products: 缺少重点产品 422')
for (const category of categories) {
  checkRequired(category.slug, 'categories.slug')
  checkRequired(category.label, `categories ${category.slug}.label`)
  if (!Array.isArray(category.ids)) error(`categories ${category.slug}: ids 必须为数组`)
}

checkIds(products, 'products')
for (const product of products) {
  checkRequired(product.title, `products ${product.id}.title`)
  checkRequired(product.summary, `products ${product.id}.summary`)
  checkRequired(product.introHtml, `products ${product.id}.introHtml`)
  checkRequired(product.contentHtml, `products ${product.id}.contentHtml`)
  if (!categorySlugs.has(product.category)) error(`products ${product.id}: 未知分类 ${product.category}`)
  const category = categories.find(item => item.slug === product.category)
  if (category && !category.ids.includes(product.id)) error(`products ${product.id}: 未出现在分类 ${product.category} 的 ids 中`)
  checkAsset(product.cover, `products ${product.id}.cover`)
  checkAsset(product.coverThumb, `products ${product.id}.coverThumb`)
  checkHtmlImages(product.introHtml, `products ${product.id}.introHtml`)
  checkHtmlImages(product.contentHtml, `products ${product.id}.contentHtml`)
  for (const image of product.gallery || []) {
    checkAsset(image.src, `products ${product.id}.gallery.src`)
    checkAsset(image.thumb, `products ${product.id}.gallery.thumb`)
  }
}

for (const [name, documents] of [['solutions', solutions], ['cases', cases]] as const) {
  checkIds(documents, name)
  for (const doc of documents) {
    checkRequired(doc.title, `${name} ${doc.id}.title`)
    checkRequired(doc.summary, `${name} ${doc.id}.summary`)
    checkRequired(doc.groupSlug, `${name} ${doc.id}.groupSlug`)
    checkRequired(doc.contentHtml, `${name} ${doc.id}.contentHtml`)
    checkAsset(doc.cover, `${name} ${doc.id}.cover`)
    checkAsset(doc.coverThumb, `${name} ${doc.id}.coverThumb`)
    checkHtmlImages(doc.contentHtml, `${name} ${doc.id}.contentHtml`)
  }
}

checkIds(news, 'news')
let latestNewsDate = ''
for (const doc of news) {
  checkRequired(doc.title, `news ${doc.id}.title`)
  checkRequired(doc.summary, `news ${doc.id}.summary`)
  checkRequired(doc.contentHtml, `news ${doc.id}.contentHtml`)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(doc.date) || Number.isNaN(Date.parse(doc.date))) error(`news ${doc.id}: 日期格式无效（${doc.date}）`)
  if (doc.date > latestNewsDate) latestNewsDate = doc.date
  checkAsset(doc.cover, `news ${doc.id}.cover`)
  checkAsset(doc.coverThumb, `news ${doc.id}.coverThumb`)
  checkHtmlImages(doc.contentHtml, `news ${doc.id}.contentHtml`)
}

const materialSlugs = new Set<string>()
for (const doc of materials.documents) {
  checkRequired(doc.slug, 'materials.slug')
  if (materialSlugs.has(doc.slug)) error(`materials: slug 重复（${doc.slug}）`)
  materialSlugs.add(doc.slug)
  checkRequired(doc.title, `materials ${doc.slug}.title`)
  checkRequired(doc.description, `materials ${doc.slug}.description`)
  if (typeof doc.file !== 'string' || !doc.file.startsWith('/spaq/materials/') || !existsSync(path.join(publicDir, doc.file))) {
    error(`materials ${doc.slug}: 文件不存在（${String(doc.file)}）`)
  } else {
    checkedAssets.add(doc.file)
  }
  for (const image of doc.images || []) {
    checkAsset(image.src, `materials ${doc.slug}.images.src`)
    checkAsset(image.thumb, `materials ${doc.slug}.images.thumb`)
  }
}

for (const banner of home.banners) {
  checkAsset(banner.desktop, 'home.banner.desktop')
  checkAsset(banner.mobile, 'home.banner.mobile')
  if (typeof banner.href !== 'string' || !banner.href.startsWith('/')) error(`home.banner: href 必须站内路径（${String(banner.href)}）`)
  if (retiredProductIds.some(id => banner.href.endsWith(`/${id}`))) error(`home.banner: 指向已下架产品（${banner.href}）`)
}

if (site.counts.products !== products.length) error(`site.counts.products: ${site.counts.products} ≠ ${products.length}`)
if (site.counts.solutions !== solutions.length) error(`site.counts.solutions: ${site.counts.solutions} ≠ ${solutions.length}`)
if (site.counts.cases !== cases.length) error(`site.counts.cases: ${site.counts.cases} ≠ ${cases.length}`)
if (site.counts.news !== news.length) error(`site.counts.news: ${site.counts.news} ≠ ${news.length}`)
if (site.latestNewsDate !== latestNewsDate) error(`site.latestNewsDate: ${site.latestNewsDate} ≠ ${latestNewsDate}`)

for (const message of errors) console.error(`ERROR ${message}`)
console.log(`内容校验：产品 ${products.length}，解决方案 ${solutions.length}，案例 ${cases.length}，新闻 ${news.length}，资料 ${materials.documents.length}，首页横幅 ${home.banners.length}；图片与文件 ${checkedAssets.size}。`)
console.log(`结果：${errors.length} 个错误。`)
if (errors.length) process.exitCode = 1
