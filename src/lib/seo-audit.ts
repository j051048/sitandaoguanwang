import { siteURL } from './constants'

export type AuditStatus = 'pass' | 'warn' | 'fail'
export type AuditKind = 'home' | 'product' | 'solution' | 'article' | 'case' | 'fixture' | 'other'

export type AuditCheck = {
  id: string
  label: string
  status: AuditStatus
  detail: string
  suggestion?: string
}

export type AuditResult = {
  url: string
  kind: AuditKind
  status: AuditStatus
  title: string
  checkedAt: string
  range: string
  checks: AuditCheck[]
}

export type AuditReport = {
  startedAt: string
  finishedAt: string
  durationMs: number
  siteUrl: string
  status: AuditStatus
  results: AuditResult[]
}

type Target = { url: string; kind: AuditKind; expectedModel?: string }

const CHECK_LABELS: Record<string, string> = {
  reachable: '页面能否正常打开',
  title: '网页标题',
  description: '搜索结果简介',
  h1: '页面主标题',
  lang: '页面语言标识',
  canonical: '标准网址声明',
  indexable: '是否允许搜索引擎收录',
  content: '网页正文完整度',
  links: '站内跳转链接',
  structured: '搜索引擎名片信息',
  brand: '公司名称是否完整',
  model: '产品型号是否一致',
  placeholders: '是否残留测试文字',
}

function pagePath(url: string) {
  try { return new URL(url).pathname.replace(/\/$/, '') || '/' } catch { return url }
}

function kindFor(path: string): AuditKind {
  if (path === '/' || path === '/en') return 'home'
  if (/^\/(en\/)?products\/[^/]+$/.test(path)) return 'product'
  if (/^\/(en\/)?solutions\/[^/]+$/.test(path)) return 'solution'
  if (/^\/(en\/)?insights\/[^/]+$/.test(path)) return 'article'
  if (/^\/(en\/)?cases\/[^/]+$/.test(path)) return 'case'
  if (path.startsWith('/api/seo/fixture')) return 'fixture'
  return 'other'
}

function decode(value: string) {
  return value
    .replaceAll('&amp;', '&').replaceAll('&quot;', '"').replaceAll('&#39;', "'")
    .replaceAll('&lt;', '<').replaceAll('&gt;', '>').replace(/\s+/g, ' ').trim()
}

function firstMatch(html: string, pattern: RegExp) {
  const match = html.match(pattern)
  return match ? decode(match[1]) : ''
}

function textContent(html: string) {
  return decode(html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' '))
}

function jsonLdNodes(html: string): Record<string, unknown>[] {
  const nodes: Record<string, unknown>[] = []
  for (const match of html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const parsed = JSON.parse(match[1]) as unknown
      const queue = Array.isArray(parsed) ? parsed : [parsed]
      while (queue.length) {
        const node = queue.shift()
        if (!node || typeof node !== 'object') continue
        const record = node as Record<string, unknown>
        if (Array.isArray(record['@graph'])) queue.push(...record['@graph'])
        nodes.push(record)
      }
    } catch {
      // 单个坏 JSON-LD 不应中断整页检查
    }
  }
  return nodes
}

function typesOf(nodes: Record<string, unknown>[]) {
  return new Set(nodes.flatMap(node => Array.isArray(node['@type']) ? node['@type'] : [node['@type']]).filter((value): value is string => typeof value === 'string'))
}

async function internalLinks(html: string) {
  const links = new Set<string>()
  for (const match of html.matchAll(/<a\b[^>]*href=["'](\/[^"'#?]*)/gi)) {
    const href = match[1]
    if (!href || href.startsWith('/api/') || href.startsWith('/admin') || href.startsWith('/preview')) continue
    if (/\.(?:png|jpe?g|webp|svg|pdf|txt|zip)$/i.test(href)) continue
    links.add(href)
    if (links.size >= 18) break
  }
  const sample = [...links].slice(0, 6)
  const broken: string[] = []
  await Promise.all(sample.map(async href => {
    try {
      const response = await fetch(new URL(href, siteURL()), { method: 'GET', redirect: 'manual', signal: AbortSignal.timeout(8000) })
      if (response.status >= 400) broken.push(`${href} (${response.status})`)
    } catch {
      broken.push(href)
    }
  }))
  return { count: links.size, broken }
}

async function auditUrl(target: Target, checkedAt: string): Promise<AuditResult> {
  const response = await fetch(target.url, {
    redirect: 'follow',
    headers: { 'user-agent': 'ZHZ-SEO-Audit/1.0', accept: 'text/html' },
    signal: AbortSignal.timeout(15000),
  }).catch(() => null)
  if (!response || !response.ok) {
    return {
      url: target.url, kind: target.kind, status: 'fail', title: '（无法读取）', checkedAt, range: 'HTTP 可访问性',
      checks: [{ id: 'reachable', label: CHECK_LABELS.reachable, status: 'fail', detail: response ? `HTTP ${response.status}` : '请求超时或连接失败', suggestion: '确认站点已启动、URL 正确且无需登录。' }],
    }
  }
  const html = await response.text()
  const path = pagePath(target.url)
  const title = firstMatch(html, /<title[^>]*>([\s\S]*?)<\/title>/i)
  const description = firstMatch(html, /<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i) || firstMatch(html, /<meta[^>]+content=["']([^"']*)["'][^>]+name=["']description["']/i)
  const canonical = firstMatch(html, /<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']*)["']/i)
  const lang = firstMatch(html, /<html[^>]+lang=["']([^"']*)["']/i)
  const h1s = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].map(match => textContent(match[1])).filter(Boolean)
  const robots = firstMatch(html, /<meta[^>]+name=["']robots["'][^>]+content=["']([^"']*)["']/i)
  const text = textContent(html)
  const nodes = jsonLdNodes(html)
  const types = typesOf(nodes)
  const checks: AuditCheck[] = []
  const add = (id: keyof typeof CHECK_LABELS, status: AuditStatus, detail: string, suggestion?: string) => checks.push({ id, label: CHECK_LABELS[id], status, detail, ...(suggestion ? { suggestion } : {}) })

  add('title', !title ? 'fail' : title.length < 8 || title.length > 70 ? 'warn' : 'pass', title ? `${title.length} 字：${title}` : '缺少网页标题', !title ? '请补充带公司名和页面主题的标题。' : title.length > 70 ? '建议精简到 70 字以内，避免搜索结果里显示不全。' : undefined)
  add('description', !description ? 'fail' : description.length < 45 || description.length > 180 ? 'warn' : 'pass', description ? `共 ${description.length} 字` : '缺少搜索简介', !description ? '请补充一句话简介，方便客户在搜索结果里一眼看懂。' : '建议控制在 45–180 字之间。')
  add('h1', h1s.length === 1 ? 'pass' : h1s.length === 0 ? 'fail' : 'warn', h1s.length ? `已设置主标题：${h1s.slice(0, 3).join(' / ')}` : '缺少主标题', h1s.length !== 1 ? '每页建议保留一个清晰的主标题。' : undefined)
  add('lang', lang && /^(zh-CN|en)$/i.test(lang) ? 'pass' : 'warn', lang ? `当前语言：${lang === 'zh-CN' ? '简体中文' : lang === 'en' ? '英文' : lang}` : '未声明页面语言', '中文页面应为简体中文，英文页面应为英文。')
  const expectedCanonical = `${siteURL()}${path === '/' ? '/' : path}`
  add('canonical', !canonical ? 'fail' : canonical.replace(/\/$/, '') === expectedCanonical.replace(/\/$/, '') ? 'pass' : 'warn', canonical ? canonical : '未声明标准网址', '请确认正式域名配置正确，防止搜索引擎把同一页面当成重复页。')
  add('indexable', /noindex/i.test(robots) ? 'fail' : 'pass', /noindex/i.test(robots) ? '当前处于「禁止搜索引擎收录」保护状态' : '允许搜索引擎正常收录', /noindex/i.test(robots) ? '如果是测试环境属于正常现象；正式上线时请让技术人员打开「允许收录」开关即可。' : undefined)
  add('content', text.length >= 600 ? 'pass' : text.length >= 250 ? 'warn' : 'fail', `页面可被搜索读取的文字约 ${text.length} 字`, text.length < 600 ? '页面文字偏少，建议补充更多产品介绍或正文内容。' : undefined)

  if (target.kind !== 'fixture') {
    const links = await internalLinks(html)
    add('links', links.broken.length ? 'fail' : links.count >= 5 ? 'pass' : 'warn', links.broken.length ? `发现 ${links.broken.length} 个异常内链：${links.broken.join('、')}` : `发现 ${links.count} 个内部链接，抽样 6 个均可访问`, links.broken.length ? '修正失效链接或改为纯文本。' : links.count < 5 ? '补充指向产品、方案或联系页的内链。' : undefined)
  } else {
    add('links', 'pass', '内部测试页跳过内链网络检查', undefined)
  }

  const expectedType = target.kind === 'product' ? 'Product' : target.kind === 'article' || target.kind === 'case' ? 'Article' : target.kind === 'solution' ? 'Service' : null
  const schemaDetail = expectedType ? `${types.has(expectedType) ? '包含' : '缺少'} ${expectedType}；已发现 ${[...types].join('、') || '无'}` : `已发现 ${[...types].join('、') || '无'}`
  add('structured', expectedType ? (types.has(expectedType) ? 'pass' : 'fail') : (types.has('Organization') ? 'pass' : 'warn'), schemaDetail, expectedType && !types.has(expectedType) ? `补充 ${expectedType} JSON-LD，使用已核实字段。` : undefined)
  const brandVisible = text.includes('斯坦道') || (target.url.includes('/en/') && /Standards Scientific Instruments/i.test(text))
  add('brand', brandVisible ? 'pass' : 'warn', brandVisible ? '页面正文出现企业名称或英文品牌' : '页面正文未出现企业名称')

  if (target.kind === 'product') {
    const product = nodes.find(node => node['@type'] === 'Product')
    const model = typeof product?.model === 'string' ? product.model : typeof product?.sku === 'string' ? product.sku : ''
    const expected = target.expectedModel
    add('model', model && (!expected || model === expected) ? 'pass' : expected ? 'fail' : 'warn', model ? `结构化数据型号：${model}` : 'Product JSON-LD 缺少 model/sku', !model ? '补充型号；型号必须与产品公开资料一致。' : expected && model !== expected ? `核对型号是否应为 ${expected}。` : undefined)
  }

  const placeholder = ['需获取正式技术资料确认', 'TEST COVER', 'TODO', 'undefined'].find(word => text.includes(word))
  add('placeholders', placeholder ? 'fail' : 'pass', placeholder ? `发现占位/测试内容：${placeholder}` : '未发现占位或测试内容', placeholder ? '移除占位语或测试素材后再对外。' : undefined)

  const status: AuditStatus = checks.some(check => check.status === 'fail') ? 'fail' : checks.some(check => check.status === 'warn') ? 'warn' : 'pass'
  return { url: target.url, kind: target.kind, status, title: title || '（无标题）', checkedAt, range: `共体检 ${checks.length} 项：标题、简介、收录状态、正文完整度、站内链接、品牌型号与测试字排查`, checks }
}

function pick(paths: string[], pattern: RegExp) {
  return paths.find(path => pattern.test(path))
}

export async function discoverTargets(): Promise<Target[]> {
  const root = siteURL()
  let locs: string[] = []
  try {
    const response = await fetch(`${root}/sitemap.xml`, { signal: AbortSignal.timeout(10000) })
    if (response.ok) {
      locs = [...(await response.text()).matchAll(/<loc>([^<]+)<\/loc>/gi)].map(match => decode(match[1].replaceAll('&amp;', '&'))).filter(value => value.startsWith(root))
    }
  } catch { /* 使用固定回退 */ }
  const paths = locs.map(value => new URL(value).pathname.replace(/\/$/, '') || '/')
  const add = (targetPath: string | undefined): Target | null => {
    if (!targetPath) return null
    const path = targetPath.replace(/\/$/, '') || '/'
    const url = path === '/' ? `${root}/` : `${root}${path}`
    const kind = kindFor(path)
    return { url, kind, ...(kind === 'product' && path.includes('fd-f-pro') ? { expectedModel: 'FD-F-Pro' } : {}) }
  }
  const targets = [
    add('/'),
    add(pick(paths, /^\/products\/[^/]+$/)),
    add(pick(paths, /^\/solutions\/[^/]+$/)),
    add(pick(paths, /^\/insights\/[^/]+$/)),
    add(pick(paths, /^\/cases\/[^/]+$/)),
    add(pick(paths, /^\/en\/products\/[^/]+$/)),
  ].filter((target): target is Target => Boolean(target))
  if (!targets.some(target => target.kind === 'product')) targets.push({ url: `${root}/products`, kind: 'other' })
  return targets
}

export function allowedAuditUrl(value: string) {
  try {
    const url = new URL(value)
    return url.origin === new URL(siteURL()).origin
  } catch {
    return false
  }
}

export async function runSeoAudit(urls?: string[]): Promise<AuditReport> {
  const started = new Date()
  const targets: Target[] = urls?.length
    ? urls.map(value => {
        const url = new URL(value).toString()
        const kind = kindFor(new URL(value).pathname)
        return { url, kind, ...(kind === 'product' && value.includes('fd-f-pro') ? { expectedModel: 'FD-F-Pro' } : {}) }
      })
    : await discoverTargets()
  const checkedAt = started.toISOString()
  const results: AuditResult[] = []
  for (const target of targets) results.push(await auditUrl(target, checkedAt))
  const finished = new Date()
  const status: AuditStatus = results.some(result => result.status === 'fail') ? 'fail' : results.some(result => result.status === 'warn') ? 'warn' : 'pass'
  return { startedAt: started.toISOString(), finishedAt: finished.toISOString(), durationMs: finished.getTime() - started.getTime(), siteUrl: siteURL(), status, results }
}
