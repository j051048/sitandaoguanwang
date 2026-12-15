/**
 * B01/B02/B03 的统一测量协议（可复跑）：
 *   node scripts/perf-audit.mjs --base=http://127.0.0.1:3411 --out=.local/evidence-20261213/perf
 *
 * - 只测生产构建（next start），每次测量用全新浏览器上下文；同一页面每组 3 次，报中位数与最差值。
 * - 桌面 1440×900、手机 390×844；--throttle 打开“手机 CPU 降速 4 倍 + 120ms 延迟 + 500KB/s 下载”。
 * - 每个结果都断言页面正文存在（H1 文本长度 ≥ 2），空白/错误页不算通过。
 * - 指标来自浏览器 Performance API：首屏 JS 传输字节、脚本解码体积、>50ms 长任务、LCP、CLS 会话窗口。
 */
import { chromium } from '@playwright/test'
import { mkdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'

const arg = name => process.argv.find(item => item.startsWith(`--${name}=`))?.split('=')[1]
const base = arg('base') || 'http://127.0.0.1:3411'
const outDir = path.resolve(arg('out') || '.local/evidence-20261213/perf')
const runs = Number(arg('runs') || 3)
const throttle = process.argv.includes('--throttle')
const sampleMs = Number(arg('sample') || 1200)
const routes = (arg('routes') || '/,/products,/products/efd-f-pro,/solutions/school-food-safety,/solutions/school-food-safety/selector,/contact')
  .split(',')
  .filter(Boolean)
const viewports = [
  { name: 'desktop', width: 1440, height: 900, mobile: false },
  { name: 'mobile', width: 390, height: 844, mobile: true },
]

const INIT = () => {
  window.__perf = { longTasks: [], cls: [], lcp: 0 }
  try {
    new PerformanceObserver(list => {
      for (const entry of list.getEntries()) window.__perf.longTasks.push({ start: entry.startTime, duration: entry.duration })
    }).observe({ type: 'longtask', buffered: true })
  } catch {}
  try {
    new PerformanceObserver(list => {
      for (const entry of list.getEntries()) {
        if (!entry.hadRecentInput) window.__perf.cls.push({ value: entry.value, start: entry.startTime, nodes: entry.sources?.map(s => [s.node?.nodeName, s.node?.id, s.node?.className].filter(x => typeof x === 'string' && x).join('.')) || [] })
      }
    }).observe({ type: 'layout-shift', buffered: true })
  } catch {}
  try {
    new PerformanceObserver(list => {
      for (const entry of list.getEntries()) window.__perf.lcp = Math.max(window.__perf.lcp, entry.startTime)
    }).observe({ type: 'largest-contentful-paint', buffered: true })
  } catch {}
  window.__perfFirstNavigation = true
}

function median(values) {
  const sorted = [...values].sort((a, b) => a - b)
  if (!sorted.length) return 0
  const middle = Math.floor(sorted.length / 2)
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2
}
function round(value) {
  return Math.round(Number(value) * 100) / 100
}

async function measure(browser, route, viewport) {
  const context = await browser.newContext({
    viewport: { width: viewport.width, height: viewport.height },
    isMobile: viewport.mobile,
    hasTouch: viewport.mobile,
    deviceScaleFactor: viewport.mobile ? 3 : 1,
    userAgent: viewport.mobile
      ? 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'
      : undefined,
  })
  await context.addInitScript(INIT)
  const page = await context.newPage()
  const errors = []
  const prefetched = new Set()
  const cache = {}
  const failed = []
  page.on('requestfailed', req => failed.push([new URL(req.url()).pathname,req.failure()?.errorText]))
  page.on('request', req => {
    const h = req.headers()
    if (h['next-router-prefetch'] || h['next-router-segment-prefetch'] || /prefetch/.test(h.purpose || h['sec-purpose'] || '')) prefetched.add(req.url())
  })
  page.on('response', res => {
    if (res.request().resourceType() === 'image') cache[res.url()] = [res.status(), res.headers()['content-type'], res.headers()['cache-control']]
  })
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text().slice(0, 200))
  })
  page.on('pageerror', error => errors.push(String(error).slice(0, 200)))
  let cdp = null
  if (throttle) {
    cdp = await context.newCDPSession(page)
    await cdp.send('Network.enable')
    await cdp.send('Network.emulateNetworkConditions', {
      offline: false, latency: 120, downloadThroughput: 500000, uploadThroughput: 200000, connectionType: 'cellular3g',
    })
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
  }
  const started = Date.now()
  const response = await page.goto(base + route, { waitUntil: 'load', timeout: 60000 })
  await page.waitForTimeout(sampleMs)
  const metrics = await page.evaluate(prefetch => {
    const nav = performance.getEntriesByType('navigation')[0]
    const resources = performance.getEntriesByType('resource')
    const pre = resources.filter(r => prefetch.includes(r.name) || r.name.includes('_rsc='))
    const scripts = resources.filter(r => !pre.includes(r) && (/\.js($|\?)/.test(r.name) || r.initiatorType === 'script'))
    const perf = window.__perf
    const long = perf.longTasks
    const clsWindows = []
    let session = 0
    let first = 0
    let last = 0
    for (const shift of perf.cls) {
      if (!session || shift.start - last > 1000 || shift.start - first > 5000) {
        first = shift.start
        session = 0
      }
      session += shift.value
      last = shift.start
      clsWindows.push({ value: session, start: first })
    }
    const heading = document.querySelector('h1')?.textContent?.trim() || ''
    return {
      headingLength: heading.length,
      bodyTextLength: (document.body?.innerText || '').replace(/\s+/g, '').length,
      shifts: perf.cls,
      scripts: scripts.map(r => [new URL(r.name).pathname, r.encodedBodySize]),
      images: Array.from(document.images).map(img => ({ src: img.currentSrc, width: img.width, natural: img.naturalWidth, priority: img.fetchPriority, loading: img.loading, bytes: resources.find(r => r.name === img.currentSrc)?.encodedBodySize })),
      jsEncodedBytes: scripts.reduce((s,r)=>s+r.encodedBodySize,0),
      prefetchBytes: pre.reduce((s,r)=>s+r.encodedBodySize,0),
      prefetchTransfer: pre.reduce((s,r)=>s+r.transferSize,0),
      jsTransferBytes: scripts.reduce((total, entry) => total + (entry.transferSize || 0), 0),
      jsDecodedBytes: scripts.reduce((total, entry) => total + (entry.decodedBodySize || 0), 0),
      scriptCount: scripts.length,
      longTaskCount: long.length,
      longTaskTotal: long.reduce((total, task) => total + task.duration, 0),
      longTaskMax: long.reduce((max, task) => Math.max(max, task.duration), 0),
      lcp: perf.lcp,
      cls: Math.max(0, ...clsWindows.map(window => window.value)),
      domNodes: document.getElementsByTagName('*').length,
      ttfb: nav?.responseStart || 0,
      domContentLoaded: nav?.domContentLoadedEventEnd || 0,
      load: nav?.loadEventEnd || 0,
    }
  }, [...prefetched])
  for (const image of metrics.images) image.response = cache[image.src]
  await context.close()
  return {
    route,
    viewport: viewport.name,
    status: response?.status() ?? 0,
    elapsedMs: Date.now() - started,
    errors,
    failed,
    ...metrics,
    ok: metrics.headingLength >= 2 && metrics.bodyTextLength > 200 && (response?.status() ?? 0) < 400,
  }
}

const browser = await chromium.launch({ headless: true, channel: process.env.SMOKE_BROWSER_CHANNEL || undefined })
const results = []
try {
  for (const viewport of viewports) {
    for (const route of routes) {
      const samples = []
      for (let index = 0; index < runs; index += 1) samples.push(await measure(browser, route, viewport))
      console.log(viewport.name,route,samples.map(s=>[s.jsEncodedBytes,s.cls]))
      const pick = key => samples.map(sample => sample[key])
      results.push({
        route,
        viewport: viewport.name,
        runs: samples.length,
        samples,
        ...Object.fromEntries(['jsEncodedBytes','prefetchBytes','prefetchTransfer'].map(key => [key, {median:median(pick(key)), worst:Math.max(...pick(key))}])),
        ok: samples.every(sample => sample.ok),
        status: samples.map(sample => sample.status),
        errors: [...new Set(samples.flatMap(sample => sample.errors))].slice(0, 5),
        jsTransferBytes: { median: round(median(pick('jsTransferBytes'))), worst: Math.max(...pick('jsTransferBytes')) },
        jsDecodedBytes: { median: round(median(pick('jsDecodedBytes'))), worst: Math.max(...pick('jsDecodedBytes')) },
        jsTransferKB: { median: round(median(pick('jsTransferBytes')) / 1000), worst: round(Math.max(...pick('jsTransferBytes')) / 1000) },
        scriptCount: { median: median(pick('scriptCount')), worst: Math.max(...pick('scriptCount')) },
        longTaskCount: { median: median(pick('longTaskCount')), worst: Math.max(...pick('longTaskCount')) },
        longTaskTotal: { median: round(median(pick('longTaskTotal'))), worst: round(Math.max(...pick('longTaskTotal'))) },
        longTaskMax: { median: round(median(pick('longTaskMax'))), worst: round(Math.max(...pick('longTaskMax'))) },
        lcp: { median: round(median(pick('lcp'))), worst: round(Math.max(...pick('lcp'))) },
        cls: { median: round(median(pick('cls'))), worst: round(Math.max(...pick('cls'))) },
        headingLength: Math.min(...pick('headingLength')),
        domNodes: median(pick('domNodes')),
      })
    }
  }
} finally {
  await browser.close()
}
mkdirSync(outDir, { recursive: true })
const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\..+/, '')
const file = path.join(outDir, `perf-${stamp}${throttle ? '-throttled' : ''}.json`)
writeFileSync(file, JSON.stringify({ base, runs, throttle, sampleMs, routes, viewports, results }, null, 2))
for (const item of results) {
  console.log(`${item.viewport.padEnd(8)} ${item.route.padEnd(46)} ok=${item.ok} js=${item.jsTransferKB.median}KB(${item.jsTransferKB.worst}) longMax=${item.longTaskMax.median}ms lcp=${item.lcp.median}ms cls=${item.cls.median}`)
}
console.log('written ' + file)
for (const item of results) {
  if (item.jsEncodedBytes.worst > 200000) console.warn('JS budget exceeded', item.viewport, item.route)
  if (!item.ok || item.errors.length || item.samples.some(s => s.cls>0.1)) process.exitCode = 1
}
