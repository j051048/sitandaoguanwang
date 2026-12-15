import assert from 'node:assert/strict'
import { chromium, expect } from '@playwright/test'
import { writeFileSync } from 'node:fs'

const baseURL = process.env.PLAYWRIGHT_BASE_URL
assert.equal(new URL(baseURL).hostname, '127.0.0.1')
const out = process.argv[2] || '.local'
const browser = await chromium.launch({channel:process.env.SMOKE_BROWSER_CHANNEL})
const routes = ['/', '/products','/products/efd-f-pro','/solutions/school-food-safety','/contact','/support/school-kitchen']
const targets = ['.button-row a, .hero a', '.catalog-section form button[type=submit]', '.detail-copy .button-row a', '.school-hero__actions a', 'form.inquiry-form button[type=submit]', '.school-group-card__links a']
if (process.env.NEXT_PUBLIC_SCHOOL_SELECTOR === '1') {
  routes.push('/solutions/school-food-safety/selector')
  targets.push('.ss-app button')
}
const results = []
const errors = []
async function check(width, prefix, i) {
  const route = prefix + (i === 0 && prefix ? '' : routes[i])
  const page = await browser.newPage({baseURL,viewport:{width,height:900},isMobile:width<=390,hasTouch:width<=390})
  page.setDefaultTimeout(5000)
  const result = {width,route}
  results.push(result)
  try {
    await page.addInitScript(()=>{
      window.shifts=[]
      new PerformanceObserver(list=>{
        for (const e of list.getEntries()) window.shifts.push({time:e.startTime, value:e.value, recent:e.hadRecentInput,
          nodes:e.sources?.map(s=>s.node?.tagName+'.'+s.node?.className)})
      }).observe({type:'layout-shift',buffered:true})
    })
    if(width===375) await page.route('**/images/**', async r=>{await new Promise(resolve=>setTimeout(resolve,260));await r.continue()})
    assert.equal((await page.goto(route,{timeout:30000})).status(),200)
    const title = page.locator('main h1').first()
    await expect(title).toBeVisible({timeout:5000})
    await page.evaluate(()=>document.fonts.ready)
    result.synthetic = width===320
    if (result.synthetic) {
      await title.evaluate(h=>{h.textContent += ' · '+ h.textContent})
      await page.addStyleTag({content:'body { font-family: Arial, sans-serif !important; }'})
    }
    const action = page.locator('main').locator(targets[i]).filter({visible:true}).first()
    await action.waitFor()
    await expect(action).toBeEnabled()
    result.action = ((await action.getAttribute('aria-label')) || await action.innerText()).trim().slice(0,55)
    await action.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
    // Reach the target through real keyboard navigation. In particular, a streamed
    // product link can replace the fallback between two separate protocol calls.
    if(i===2) {
      const reached = async () => action.evaluate(el=>el===document.activeElement)
      for (let step=0; step<150 && !(await reached()); step++) await page.keyboard.press('Tab')
    } else {
      await action.focus()
    }
    await expect(action).toBeFocused({timeout:2000})
    await action.click({trial:true,timeout:3000})
    await page.waitForTimeout(180)
    await expect(action).toBeFocused({timeout:2000})
    result.overflow = await page.evaluate(()=>document.documentElement.scrollWidth - innerWidth)
    assert.ok(result.overflow<=1,'horizontal overflow '+result.overflow)
    if (width===390 && !prefix) {
      if(i===1) {
        await page.locator('.pagination a').nth(1).click()
        await expect(page.locator('.pagination [aria-current]')).toHaveText('2')
        await page.goto('/products?q=ZHZ_NO_MATCH_009')
        await expect(page.locator('.results-clear')).toBeVisible()
        await page.locator('.category-list a').nth(1).click()
        await expect(page.locator('.category-list a').nth(1)).toHaveAttribute('aria-current','page')
      }
      if(i===4) {
        await action.click()
        await expect(page.locator('form.inquiry-form [aria-invalid=true],form.inquiry-form [role=alert],form.inquiry-form :invalid').first()).toBeVisible()
      }
      if(i===6) {
        await page.locator('.ss-app').getByRole('button',{name:'学校 / 幼儿园',exact:true}).click()
        await expect(page.getByRole('button',{name:'改造现有食堂',exact:true})).toBeVisible()
      }
    }
    await page.waitForTimeout(100)
    result.shifts = await page.evaluate(()=>window.shifts)
    let start = -Infinity, last = -Infinity, sum = 0
    result.cls = 0
    for (const shift of result.shifts.filter(s=>!s.recent)) {
      if (shift.time-last>=1000 || shift.time-start>=5000) { sum=0; start=shift.time }
      last=shift.time
      sum+=shift.value
      result.cls=Math.max(result.cls,sum)
    }
    if (!result.synthetic) assert.ok(result.cls <= 0.1, 'unexpected CLS '+result.cls)
  } catch(e) {
    result.error=String(e).slice(0,360)
    console.log(width,route,result.error)
    errors.push(result)
    await page.screenshot({path:out+'/error-'+width+'-'+prefix.length+'-'+i+'.png'}).catch(()=>{})
  } finally { await page.close() }
}
try {
  for (const prefix of ['', '/en']) {
    const context = await browser.newPage({baseURL,viewport:{width:375,height:844},isMobile:true})
    await context.goto(prefix + '/products/efd-f-pro?context=school')
    const link=context.locator('.detail-copy .button-row a').first()
    const original=await link.elementHandle()
    await link.focus()
    await expect(link).toHaveAttribute('href',/context=school/)
    await expect(context.locator('.detail-nav-cta')).toHaveAttribute('href',/context=school/)
    assert.ok(await original.evaluate(el=>el.isConnected && el===document.activeElement))
    await link.press('Enter')
    await context.waitForURL(url=>url.pathname===prefix+'/contact' && url.searchParams.get('context')==='school')
    await context.close()
  }
  console.log('PASS same focused product link and school context, both languages')
  for (const width of [390,320,375,768,1024,1440,1920]) {
    for (const i of routes.keys()) await Promise.all(['','/en'].map(p=>check(width,p,i)))
    console.log(width,results.length,'cases, failures:',errors.length)
    writeFileSync(out+'/layout.json',JSON.stringify(results,null,2))
  }
} finally { await browser.close() }
assert.equal(errors.length,0)
assert.equal(results.length,routes.length*7*2)
