import { chromium } from '@playwright/test'
import sharp from 'sharp'
import { writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const out = process.argv[2] || '.local'
const baseURL = process.env.PLAYWRIGHT_BASE_URL
assert.equal(new URL(baseURL).hostname, '127.0.0.1')
const browser = await chromium.launch({channel: process.env.SMOKE_BROWSER_CHANNEL})
const report = []
try {
  for (const width of [390,1440]) for (const dpr of [1,2]) {
    for (const route of ['/', '/products','/solutions/school-food-safety']) {
      const page = await browser.newPage({baseURL,viewport:{width,height:900},deviceScaleFactor:dpr})
      const files = new Map()
      page.on('response', r => {
        if (r.request().resourceType() === 'image') files.set(r.url(),r.headers())
      })
      await page.goto(route)
      const key = [width,dpr,route.split('/').pop() || 'home'].join('-')
      await page.locator('header .brand img').first().waitFor({ timeout:7000 })
      if (route==='/products') await page.locator('.product-grid img').first().waitFor({timeout:7000})
      // Capture the actual first viewport after its lazy images have decoded.
      await page.evaluate(()=>Promise.all([...document.images].filter(img=>{
        const r=img.getBoundingClientRect()
        return r.width && r.bottom>0 && r.top<innerHeight
      }).map(img=>img.decode())))
      await page.screenshot({path:out+'/'+key+'.png'})
      if (route.includes('school')) await page.locator('#sample-selection').first().scrollIntoViewIfNeeded()
      await page.waitForTimeout(520)
      if (route.includes('school')) await page.screenshot({path:out+'/'+key+'-samples.png'})
      const rows = await page.evaluate(() => Array.from(document.images)
        .filter(i=>i.currentSrc && i.getBoundingClientRect().width && i.getBoundingClientRect().bottom>0 && i.getBoundingClientRect().top<innerHeight)
        .map(i=>({src:i.currentSrc,width:Math.round(i.getBoundingClientRect().width),loaded:i.naturalWidth>0,
          loading:i.loading,priority:i.fetchPriority,bytes:performance.getEntriesByName(i.currentSrc)[0]?.encodedBodySize})))
      for (const row of rows) {
        assert.ok(row.loaded && !row.src.includes('/original/'),row.src)
        row.cache=files.get(row.src)?.['cache-control']
        if (row.src.startsWith(baseURL+'/images/')) {
          assert.match(row.cache || '', /immutable/)
          assert.ok(row.bytes>0)
        }
        if (row.src.startsWith(baseURL)) {
          const {width,height,format,hasAlpha}=await sharp(await (await page.request.get(row.src)).body()).metadata()
          Object.assign(row,{widthPx:width,heightPx:height,format,hasAlpha,src:row.src.slice(baseURL.length)})
        }
      }
      assert.ok(rows.length && ![...files.keys()].some(u=>u.includes('/original/')))
      if (process.env.SELF_HOSTED_IMAGES === '1' && process.env.DISABLE_IMAGE_VARIANTS !== '1') {
        assert.ok(rows.some(r=>r.src.includes('/images/resized/') && r.hasAlpha), 'transparent public variant missing')
        if (route==='/') {
          assert.notEqual(await page.locator('.hero-image').getAttribute('loading'),'lazy')
          assert.ok(await page.locator('img[loading=lazy]').count())
          assert.ok(await page.locator('link[rel=preload][as=image]').count() || await page.evaluate(() =>
            performance.getEntriesByType('resource').some(e=>e.initiatorType==='link' && e.name===document.querySelector('.hero-image').currentSrc)))
        }
      }
      report.push({key,rows})
      console.log(key,rows.reduce((n,r)=>n+r.bytes,0))
      writeFileSync(out+'/images.json',JSON.stringify(report,null,2))
      await page.close()
    }
  }
  const failure = await browser.newPage({baseURL,viewport:{width:1440,height:900}})
  await failure.route('**/_next/image**', async route=>{
    await new Promise(resolve=>setTimeout(resolve,300))
    await route.abort()
  })
  await failure.route('**/images/**', async route=>{
    await new Promise(resolve=>setTimeout(resolve,300))
    await route.abort()
  })
  await failure.goto('/products')
  await failure.locator('.product-grid .product-image-placeholder').nth(1).waitFor({timeout:7000})
  assert.ok(await failure.locator('.product-grid .product-image-placeholder').count()>=2)
  await failure.locator('.product-grid a').first().click({trial:true})
  console.log('PASS slow failed image fallback and card interaction')
} finally { await browser.close() }
