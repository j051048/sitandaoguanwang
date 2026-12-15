#!/usr/bin/env node
/**
 * C05：可重放的隔离压测脚本。
 * - 默认拒绝非回环地址、非回环数据库、非模拟通知接收器；
 * - 读场景按 1/5/10（可选 20）并发逐档跑，每档默认 30 秒；
 * - 写场景用限量虚构数据与独立幂等键；
 * - 搜索用真实 /search?q=FD 并断言业务命中，不新增假接口。
 */
import { writeFileSync, mkdirSync } from 'node:fs'
import { randomUUID } from 'node:crypto'
import { dirname } from 'node:path'

const args = new Map()
for (let i = 2; i < process.argv.length; i += 1) {
  const arg = process.argv[i]
  if (!arg.startsWith('--')) continue
  const [key, inline] = arg.slice(2).split('=', 2)
  if (inline !== undefined) args.set(key, inline)
  else args.set(key, process.argv[i + 1]?.startsWith('--') ? true : process.argv[i + 1])
}
const base = (args.get('base') || process.env.LOAD_BASE_URL || 'http://127.0.0.1:3411').replace(/\/$/, '')
// 咨询接口按站点正式地址校验同源；压测来源头必须与 NEXT_PUBLIC_SITE_URL 一致。
const siteOrigin = (() => { try { return new URL(process.env.NEXT_PUBLIC_SITE_URL || base).origin } catch { return base } })()
const out = args.get('out') || '.local/evidence-20261213/c05/load-test.json'
const seconds = Number(args.get('seconds') || 30)
const levels = String(args.get('levels') || '1,5,10').split(',').map(Number)
const allowFar = false
const only = args.get('scenario')

function fail(message) {
  console.error(`[load-test] ${message}`)
  process.exit(2)
}

if (!process.env.BACKEND_VERIFY_RUN_ID || process.env.SEED_ADMIN_EMAIL !== 'admin@verification.invalid' || base !== siteOrigin) fail('需要 verify-backend 隔离实例及与之匹配的站点地址。')
if (!levels.length || levels.some(n => !Number.isInteger(n) || n < 1 || n > 20) || !(seconds > 0 && seconds <= 300)) fail('请核对并发档或持续时间。')
const host = new URL(base).hostname
if (!allowFar && !['127.0.0.1', 'localhost', '::1'].includes(host)) fail('目标不是回环地址；隔离压测默认只允许本机。')
const db = process.env.DATABASE_URL || ''
const dbHost = (() => { try { return new URL(db).hostname } catch { return 'unknown' } })()
if (!allowFar && !['127.0.0.1', 'localhost', '::1'].includes(dbHost)) fail('DATABASE_URL 不是回环地址；拒绝在非隔离库上压测。')
const webhook = process.env.INQUIRY_WEBHOOK_URL || ''
if (webhook && !['127.0.0.1','localhost'].includes(new URL(webhook).hostname)) fail('INQUIRY_WEBHOOK_URL 不是本地模拟接收器。')

const products = JSON.parse((await import('node:fs')).readFileSync('src/data/products.json', 'utf8'))
const slug = products.find(item => item.slug)?.slug || 'device-data-platform'

/** 每个场景：请求构造 + 成功判定（同时校验接口语义，避免把错误页当快照）。 */
const SCENARIOS = {
  home: { kind: 'read', path: () => '/', ok: body => body.includes('<h1') },
  catalog: { kind: 'read', path: () => '/products', ok: body => body.includes('产品') },
  detail: { kind: 'read', path: () => `/products/${slug}`, ok: body => body.includes('<h1') },
  search: { kind: 'read', path: () => '/search?q=FD', ok: body => /FD|快检|速测/.test(body) && !/未找到|No results/.test(body) },
  school: { kind: 'read', path: () => '/solutions/school-food-safety', ok: body => body.includes('校园') },
  inquiry: {
    kind: 'write',
    build: (index, level) => ({
      method: 'POST',
      path: '/api/inquiry',
      headers: { 'content-type': 'application/json', origin: siteOrigin, 'x-verify-client-ip': `10.9.${level}.${index % 250}` },
      body: JSON.stringify({
        requestId: randomUUID(),
        intent: 'support', name: '压测虚构联系人', contact: 'load-test@example.com',
        message: '这是隔离压测的虚构咨询，不发送真实通知。', consent: true,
        mode: 'device', sourcePage: '/products', deviceNote: '隔离压测虚构：现场 4 台旧留样柜，型号不清楚。',
      }),
      ok: (body, status) => status === 201 && Boolean(JSON.parse(body).reference),
    }),
  },
  cron: {
    kind: 'read',
    skip: !process.env.CRON_SECRET,
    build: () => ({ path: '/api/cron/notifications', headers: process.env.CRON_SECRET ? { authorization: `Bearer ${process.env.CRON_SECRET}` } : {}, ok: (_, status) => status === 200 }),
  },
}

async function hit(scenario, index, level) {
  const spec = typeof scenario.build === 'function'
    ? scenario.build(index, level)
    : { path: typeof scenario.path === 'function' ? scenario.path(index) : scenario.path, ok: scenario.ok }
  const started = performance.now()
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 15000)
  try {
    const response = await fetch(`${base}${spec.path}`, { method: spec.method || 'GET', headers: spec.headers, body: spec.body, signal: controller.signal, redirect: 'manual' })
    const body = await response.text()
    const ok = response.ok && (!spec.ok || spec.ok(body, response.status))
    return { ms: performance.now() - started, status: response.status, ok, bytes: Buffer.byteLength(body) }
  } catch {
    return { ms: performance.now() - started, status: 0, ok: false, bytes: 0 }
  } finally {
    clearTimeout(timer)
  }
}

function percentile(sorted, p) {
  if (sorted.length === 0) return 0
  const index = Math.min(sorted.length - 1, Math.max(0, Math.ceil((p / 100) * sorted.length) - 1))
  return Math.round(sorted[index] * 10) / 10
}

async function runLevel(name, scenario, concurrency) {
  // 写场景限量：每档最多 100 次请求，避免把虚构数据写爆。
  const budget = scenario.kind === 'write' ? 100 : Infinity
  const deadline = performance.now() + seconds * 1000
  const results = []
  let issued = 0
  async function worker() {
    while (performance.now() < deadline && issued < budget) {
      issued += 1
      results.push(await hit(scenario, issued, concurrency))
    }
  }
  await Promise.all(Array.from({ length: concurrency }, worker))
  const latencies = results.map(item => item.ms).sort((a, b) => a - b)
  const ok = results.filter(item => item.ok).length
  const errors = results.filter(item => !item.ok && item.status === 0).length
  const throttled = results.filter(item => item.status === 429).length
  return {
    scenario: name, concurrency, seconds,
    samples: results.length, ok, errorRate: results.length ? Math.round(((results.length - ok) / results.length) * 10000) / 100 : 0,
    timeouts: errors, throttled,
    throughput: Math.round((results.length / seconds) * 10) / 10,
    p50: percentile(latencies, 50), p95: percentile(latencies, 95), p99: percentile(latencies, 99),
    max: latencies.at(-1) ?? 0,
  }
}

async function warmup() {
  for (const name of ['home', 'catalog', 'detail', 'search']) await hit(SCENARIOS[name], 0, 0)
}

await warmup()
const report = { base, generatedAt: new Date().toISOString(), levels, seconds, rows: [] }
for (const [name, scenario] of Object.entries(SCENARIOS)) {
  if (only && only !== name) continue
  if (scenario.kind === 'write' && args.has('read-only')) continue
  if (scenario.skip) { console.log(`[load-test] ${name} 跳过（缺少 CRON_SECRET）`); continue }
  for (const level of levels) {
    process.stdout.write(`[load-test] ${name} @${level} … `)
    const row = await runLevel(name, scenario, level)
    report.rows.push(row)
    console.log(`samples=${row.samples} p95=${row.p95}ms error=${row.errorRate}%`)
  }
}
mkdirSync(dirname(out), { recursive: true })
if (report.rows.some(row => row.samples !== row.ok)) process.exitCode = 1
writeFileSync(out, JSON.stringify(report, null, 2))
console.log(`[load-test] 证据写入 ${out}`)
