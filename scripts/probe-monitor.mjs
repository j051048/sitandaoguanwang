#!/usr/bin/env node
/**
 * A03 发布监控探针：持续访问公开页面与健康接口，逐条写入 JSONL。
 *
 * - 默认只跑一次（便于 CI / 发布后核对）；传 --watch 才循环。
 * - 每条记录包含时间、路径、状态码、耗时；首次失败单独标记 firstFailure。
 * - 有失败时退出码为 1，且不会因后续成功而消失。
 *
 * 用法：
 *   node scripts/probe-monitor.mjs --base=https://zhz.flydao.top
 *   node scripts/probe-monitor.mjs --base=http://127.0.0.1:3399 --watch --interval=60 --duration=300
 */
import { appendFileSync, mkdirSync } from 'node:fs'
import path from 'node:path'

const args = new Map(process.argv.slice(2).map(arg => {
  const [key, ...rest] = arg.replace(/^--/, '').split('=')
  return [key, rest.length ? rest.join('=') : true]
}))
const base = String(args.get('base') || process.env.SMOKE_BASE_URL || 'http://127.0.0.1:3399').replace(/\/$/, '')
const out = path.resolve(String(args.get('out') || process.env.PROBE_LOG || '.local/probe-monitor.jsonl'))
const watch = args.has('watch')
const interval = Number(args.get('interval') || 300) * 1000
const duration = args.has('duration') ? Number(args.get('duration')) * 1000 : 0
const timeout = Number(args.get('timeout') || 8000)

const paths = [
  '/api/health',
  '/',
  '/products',
  '/solutions',
  '/solutions/school-food-safety',
  '/solutions/school-food-safety#school-equipment',
  '/en',
  '/en/products',
  '/en/solutions/school-food-safety',
  '/support/school-kitchen',
  '/cases',
  '/contact',
  '/images/school-kitchen.webp',
  '/sitemap.xml',
  '/robots.txt',
]

mkdirSync(path.dirname(out), { recursive: true })
let failures = 0
let firstFailure = null

async function probeAll() {
  const results = []
  for (const pathname of paths) {
    const url = `${base}${pathname}`
    const started = Date.now()
    let status = 0
    let error = ''
    try {
      const response = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(timeout) })
      status = response.status
      const expected = pathname === '/api/health' ? response.ok : status >= 200 && status < 400
      if (!expected) error = `unexpected status ${status}`
    } catch (reason) {
      error = reason instanceof Error ? reason.name : 'request failed'
    }
    const record = { at: new Date().toISOString(), url, status, ms: Date.now() - started, ...(error ? { error } : {}) }
    if (error) {
      failures += 1
      if (!firstFailure) firstFailure = record
    }
    results.push(record)
    appendFileSync(out, `${JSON.stringify(record)}\n`)
    console.log(`${error ? 'FAIL' : 'ok  '} ${status} ${record.ms}ms ${pathname}${error ? ` (${error})` : ''}`)
  }
  return results
}

const deadline = duration ? Date.now() + duration : 0
do {
  await probeAll()
  if (!watch) break
  if (deadline && Date.now() + interval > deadline) break
  await new Promise(resolve => setTimeout(resolve, interval))
} while (true)

console.log(`\n${failures ? `${failures} failed` : 'all ok'}; log: ${out}`)
if (firstFailure) console.log(`first failure: ${JSON.stringify(firstFailure)}`)
process.exitCode = failures ? 1 : 0
