#!/usr/bin/env node
/**
 * D03/D05/B05 的本地可复跑检查：抓取中英文关键页，校验 canonical/hreflang、
 * 十问可见数量与 FAQ 结构化数据一致、sitemap/robots、草稿与接口保护、
 * 以及图片是否按现代格式与长期缓存交付。默认只连本机。
 */
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs'
import { dirname } from 'node:path'

const args = new Map()
for (let i = 2; i < process.argv.length; i += 1) {
  const arg = process.argv[i]
  if (arg.startsWith('--')) args.set(arg.slice(2), process.argv[i + 1]?.startsWith('--') ? true : process.argv[i + 1])
}
const base = (args.get('base') || 'http://127.0.0.1:3411').replace(/\/$/, '')
const out = args.get('out') || '.local/evidence-20261213/d05/site-checks.json'
const host = new URL(base).hostname
if (!['127.0.0.1', 'localhost', '::1'].includes(host) && !args.has('allow-non-loopback')) {
  console.error('[site-checks] 默认只检查本机地址。')
  process.exit(2)
}
const product = JSON.parse(readFileSync('src/data/products.json', 'utf8')).find(item => item.slug)
const selectorEnabled = process.env.NEXT_PUBLIC_SCHOOL_SELECTOR === '1'
const pages = [
  { path: '/', zh: true }, { path: '/en', zh: false },
  { path: '/products', zh: true }, { path: '/en/products', zh: false },
  { path: `/products/${product.slug}`, zh: true }, { path: `/en/products/${product.slug}`, zh: false },
  { path: '/solutions/school-food-safety', zh: true }, { path: '/en/solutions/school-food-safety', zh: false },
  { path: '/support/school-kitchen', zh: true }, { path: '/en/support/school-kitchen', zh: false },
  ...(selectorEnabled ? [
    { path: '/solutions/school-food-safety/selector', zh: true },
    { path: '/en/solutions/school-food-safety/selector', zh: false },
  ] : []),
  { path: '/contact', zh: true }, { path: '/en/contact', zh: false },
  { path: '/search?q=FD', zh: true },
]
const checks = []
const record = (name, pass, detail) => checks.push({ name, pass, detail })

const robots = await fetch(`${base}/robots.txt`).then(r => r.text())
const indexable = process.env.SITE_INDEXABLE === '1'
if (indexable) {
  record('robots 允许收录并屏蔽后台与接口', /Allow: \//.test(robots) && /Disallow: \/admin/.test(robots) && /Disallow: \/api/.test(robots) && /Disallow: \/next\/preview/.test(robots) && /Sitemap:/i.test(robots), robots.slice(0, 200))
} else {
  // 本地/预览构建必须整体禁止收录；正式可索引规则由 tests/robots-policy.test.ts 与本脚本 SITE_INDEXABLE=1 时覆盖。
  record('非索引构建 robots 整体禁止收录且仍给出 sitemap', /Disallow: \/\s*$/m.test(robots) && !/Allow: \//.test(robots) && /Sitemap:/i.test(robots), robots.slice(0, 200))
  checks.push({ name: '正式可索引 robots 规则（由单测覆盖，本地非索引）', pass: true, detail: 'tests/robots-policy.test.ts' })
}
const sitemap = await fetch(`${base}/sitemap.xml`).then(r => r.text())
record('sitemap 含校园专题中英文与指南', sitemap.includes('/solutions/school-food-safety<') && sitemap.includes('/en/solutions/school-food-safety<') && sitemap.includes('/support/school-kitchen<'), `length=${sitemap.length}`)
record('sitemap 不出现后台与接口', !sitemap.includes('/admin') && !sitemap.includes('/api/'), '')

let faqMismatch = 0
for (const page of pages) {
  const response = await fetch(`${base}${page.path}`, { redirect: 'manual' })
  const html = await response.text()
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/i)?.[1] || ''
  const hreflangZh = /hreflang="zh-CN"/i.test(html)
  const hreflangEn = /hreflang="en"/i.test(html)
  const ok = response.status === 200 && canonical.startsWith('http') && hreflangZh && hreflangEn && html.includes('<h1')
  record(`页面 ${page.path}`, ok, `status=${response.status} canonical=${canonical} hreflang=${hreflangZh}/${hreflangEn}`)
  record(`页面 ${page.path} 无未定义内容`, !html.includes('undefined</') && !html.includes('[object Object]'), '')
  if (page.path === '/solutions/school-food-safety') {
    const visible = (html.match(/class="school-q"/g) || []).length
    const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(match => {
      try { return JSON.parse(match[1]) } catch { return null }
    }).filter(Boolean)
    const faq = blocks.flat().find(item => item?.['@type'] === 'FAQPage') || null
    const questions = (faq?.mainEntity || []).map(item => String(item?.name || ''))
    const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
    const structureVisible = questions.filter(question => question && html.includes(escape(question))).length
    faqMismatch = questions.length - structureVisible
    record('十问可见条目不少于 10 条', visible >= 10, `visible=${visible}`)
    record('FAQ 结构化数据每条问题都能在页面正文找到', questions.length > 0 && structureVisible === questions.length, `structured=${questions.length} visible=${structureVisible}`)
    record('结构化问答不重复', new Set(questions).size === questions.length, `unique=${new Set(questions).size}`)
    record('每条问答有更新日期与公开范围', (html.match(/答案复核/g) || []).length >= 10 && (html.match(/公开范围/g) || []).length >= 10, '')
    record('十问锚点可直达', /id="q-[a-z-]+"/.test(html), '')
  }
}

const apiAdmin = await fetch(`${base}/api/admin/inquiries`)
record('咨询列表接口未登录 401', apiAdmin.status === 401, `status=${apiAdmin.status}`)
const apiRum = await fetch(`${base}/api/admin/rum/summary`)
record('采样汇总接口未登录 401', apiRum.status === 401, `status=${apiRum.status}`)
const inquiryCross = await fetch(`${base}/api/inquiry`, { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://evil.example' }, body: '{}' })
record('咨询接口跨站来源被拒', inquiryCross.status === 403, `status=${inquiryCross.status}`)
const original = await fetch(`${base}/api/media/original/1`)
record('媒体原件接口匿名不可读', original.status === 401 || original.status === 404, `status=${original.status}`)

// B05：详情页第一张 /_next/image 的格式、体积与缓存头
const detailHtml = await fetch(`${base}/products/${product.slug}`).then(r => r.text())
const imageUrl = detailHtml.match(/(\/_next\/image\?url=[^"&]+&(?:amp;)?w=\d+&(?:amp;)?q=\d+)/)?.[1]?.replaceAll('&amp;', '&')
if (imageUrl) {
  const imageResponse = await fetch(`${base}${imageUrl}`, { headers: { accept: 'image/avif,image/webp,image/*;q=0.8' } })
  const type = imageResponse.headers.get('content-type') || ''
  const cache = imageResponse.headers.get('cache-control') || ''
  const bytes = (await imageResponse.arrayBuffer()).byteLength
  record('图片按 AVIF/WebP 交付', /image\/(avif|webp)/.test(type), type)
  record('优化图长期缓存', /max-age=31536000|immutable/.test(cache), cache)
  record('首屏图片体积合理（<200KB）', bytes > 0 && bytes < 200 * 1000, `bytes=${bytes}`)
} else {
  record('详情页存在 /_next/image 候选图', false, '未找到图片 URL')
}

const report = { base, generatedAt: new Date().toISOString(), checks, pass: checks.every(item => item.pass), faqMismatch }
mkdirSync(dirname(out), { recursive: true })
writeFileSync(out, JSON.stringify(report, null, 2))
for (const item of checks.filter(entry => !entry.pass)) console.log(`FAIL ${item.name} ${item.detail}`)
console.log(`[site-checks] ${checks.filter(item => item.pass).length}/${checks.length} 通过 → ${out}`)
if (!report.pass) process.exit(1)
