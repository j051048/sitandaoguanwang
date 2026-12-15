import { expect, test, type Page } from '@playwright/test'
import products from '../../src/data/products.json' with { type: 'json' }
import { solutionSeeds } from '../../src/data/editorial'
import { industrySlugs } from '../../src/lib/constants'

async function noOverflow(page: Page) {
  const widths = await page.evaluate(() => ({ content: document.documentElement.scrollWidth, viewport: window.innerWidth }))
  expect(widths.content).toBeLessThanOrEqual(widths.viewport + 1)
}

async function visibleImagesLoaded(page: Page) {
  const images = page.locator('main img:visible')
  for (const image of await images.all()) {
    await image.scrollIntoViewIfNeeded()
    await expect.poll(() => image.evaluate((node: HTMLImageElement) => node.complete && node.naturalWidth > 0)).toBe(true)
  }
}

test('homepage leads with an application case and keeps accessible product tabs', async ({ page }, info) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto('/')
  await expect(page.locator('.home-simple > section')).toHaveCount(7)
  await expect(page.locator('.industry-grid > a')).toHaveCount(7)
  const feature = page.locator('.home-applications .home-case-feature a')
  await expect(feature).toHaveAttribute('href', '/solutions/school-food-safety#workflow')
  await page.getByRole('button', { name: '下一张' }).click()
  await expect(feature).toHaveAttribute('href', '/cases/xiamen-farm-records')
  await page.getByRole('button', { name: '上一张' }).click()
  await expect(feature).toHaveAttribute('href', '/solutions/school-food-safety#workflow')
  await expect(page.locator('.home-stories article')).toHaveCount(2)
  await expect(page.getByRole('tabpanel', { name: '检测装备', exact: true }).locator('article')).toHaveCount(4)
  const copy = (await page.locator('main').innerText()).replace(/\s/g, '')
  expect(copy.length).toBeLessThanOrEqual(800)
  await visibleImagesLoaded(page)
  const before = await page.locator('.product-tabs').boundingBox()
  await page.getByRole('tab', { name: '数字平台', exact: true }).click()
  await expect(page.getByRole('tabpanel', { name: '数字平台', exact: true }).locator('article')).toHaveCount(4)
  await expect(page.getByRole('tab', { name: '数字平台', exact: true })).toHaveAttribute('aria-selected', 'true')
  const after = await page.locator('.product-tabs').boundingBox()
  expect(Math.abs(before!.height - after!.height)).toBeLessThan(3)
  await page.getByRole('tab', { name: '数字平台', exact: true }).press('ArrowLeft')
  await expect(page.getByRole('tab', { name: '检测装备', exact: true })).toBeFocused()
  await expect(page.getByRole('tab', { name: '检测装备', exact: true })).toHaveAttribute('aria-selected', 'true')
  await noOverflow(page)
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  const nextSection = await page.locator('.home-simple > section').nth(1).boundingBox()
  expect(nextSection!.y).toBeLessThan(page.viewportSize()!.height)
  await page.screenshot({ path: info.outputPath('homepage.png'), fullPage: true })
  expect(errors).toEqual([])
})

test('English homepage follows the same case and mobile navigation has one research link', async ({ page }, info) => {
  await page.goto('/en')
  await expect(page.locator('.home-applications .home-case-feature a')).toHaveAttribute('href', '/en/solutions/school-food-safety#workflow')
  await page.getByRole('button', { name: 'Next feature' }).click()
  await expect(page.locator('.home-applications .home-case-feature a')).toHaveAttribute('href', '/en/cases/xiamen-farm-records')
  await expect(page.locator('#home-title')).toContainText('Intelligent Testing')
  if (info.project.name === 'mobile') {
    await page.locator('.mobile-menu').click()
    await expect(page.getByRole('dialog').locator('a[href="/en/research"]')).toHaveCount(1)
  }
})

test('the first catalogue products and category navigation render without JavaScript', async ({ browser, baseURL }, info) => {
  test.skip(info.project.name === 'mobile', 'One server-rendering check is sufficient')
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL })
  try {
    const page = await context.newPage()
    await page.goto('/products')
    await expect(page.getByRole('heading', { name: '产品中心', exact: true })).toBeVisible()
    await expect(page.locator('.catalog-results .product-card:visible')).toHaveCount(9)
    await expect(page.locator('.category-list a[href="/products/category/forensics"]')).toBeVisible()
  } finally {
    await context.close()
  }
})

test('the scenario bundle sits in the category sidebar, not above the results', async ({ page }) => {
  await page.goto('/products')
  const kit = page.locator('aside.filter-sidebar .school-sidebar-kit')
  await expect(kit.getByRole('heading', { name: '校园食堂配套设备' })).toBeVisible()
  await expect(kit.locator('.school-sidebar-kit__list a')).toHaveCount(6)
  await expect(kit.locator('.school-sidebar-kit__list a').first()).toHaveAttribute('href', '/solutions/school-food-safety#device-morning')
  await expect(kit.locator('.school-sidebar-kit__more')).toHaveAttribute('href', '/solutions/school-food-safety#school-equipment')
  await expect(page.locator('.catalog-results .school-kit')).toHaveCount(0)
  await page.goto('/products/category/forensics')
  await expect(page.locator('.school-sidebar-kit')).toHaveCount(0)
  await noOverflow(page)
})

test('catalog retains search, filters, reset and pagination', async ({ page }, info) => {
  await page.goto('/products')
  await expect(page.locator('.results-bar')).toContainText(`共 ${products.length} 款产品`)
  await expect(page.locator('.advanced-filters')).not.toHaveAttribute('open')
  const ramanCard = page.locator('.product-card').filter({ hasText: '便携式拉曼光谱仪' })
  await expect(ramanCard.locator('.product-image-placeholder')).toHaveCount(0)
  await expect(ramanCard.locator('img')).toBeVisible()
  for (const count of await page.locator('.category-list span').all()) await expect(count).not.toHaveText('0')
  const pageLink = page.getByRole('navigation', { name: '分页', exact: true }).getByRole('link', { name: '2', exact: true })
  await pageLink.scrollIntoViewIfNeeded()
  await pageLink.click()
  await expect(pageLink).toHaveAttribute('aria-current', 'page')
  await page.getByRole('textbox', { name: '搜索产品名称、型号或检测对象' }).fill('不存在的测试型号XYZ')
  await page.getByRole('button', { name: '搜索产品', exact: true }).click()
  await expect(page.getByRole('heading', { name: '未找到匹配的产品' })).toBeVisible()
  await page.getByRole('link', { name: '清空筛选条件', exact: true }).click()
  await expect(page.locator('.results-bar')).toContainText(`共 ${products.length} 款产品`)
  await page.locator('.advanced-filters > summary').click()
  await page.getByLabel('应用行业', { exact: true }).selectOption('food-safety')
  await page.getByRole('button', { name: '应用筛选', exact: true }).click()
  await expect(page).toHaveURL(/solution=food-safety/)
  await expect(page.locator('.advanced-filters')).toHaveAttribute('open', '')
  await expect(page.getByLabel('应用行业', { exact: true })).toHaveValue('food-safety')
  await expect(page.getByRole('link', { name: '产品比较', exact: true })).toHaveAttribute('href', '/compare')
  await noOverflow(page)
  await visibleImagesLoaded(page)
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  await page.screenshot({ path: info.outputPath('catalog.png'), fullPage: true })
})

test('quick search and compare basket stay on the current product flow', async ({ page }) => {
  await page.goto('/products')
  await page.waitForLoadState('networkidle')
  await page.evaluate(() => localStorage.clear())

  const compareButtons = page.locator('.product-card .compare-toggle')
  await expect(compareButtons.first()).toBeVisible()
  await compareButtons.nth(0).click()
  await compareButtons.nth(1).click()
  await expect(page.locator('.compare-dock')).toBeVisible()
  await expect(page.locator('.compare-chip')).toHaveCount(2)
  await expect(page.locator('.compare-chip').first()).toContainText('FD-F-Pro')
  await page.locator('.compare-dock a.button').click()
  await expect(page).toHaveURL(/\/compare\?product=efd-f-pro&product=efd-f/)
  await expect(page.locator('main')).toBeVisible()

  await page.goto('/products')
  await page.locator('.quick-search-trigger').click()
  await page.locator('.quick-search-input input').fill('FD-F-Pro')
  await expect(page.locator('.quick-search-result').first()).toBeVisible()
  await expect(page.locator('.quick-search-result').first()).toContainText('FD-F-Pro')
  await page.locator('.quick-search-result').first().click()
  await expect(page).toHaveURL(/\/products\/efd-f-pro$/)

  await page.goto('/')
  await page.locator('.quick-search-trigger').click()
  await page.locator('.quick-search-input input').fill('校园食安')
  await expect(page.locator('.quick-search-result').first()).toContainText('AI 阳光智慧食堂')
  await page.locator('.quick-search-result').first().click()
  await expect(page).toHaveURL(/\/solutions\/school-food-safety$/)
  await noOverflow(page)
})

test('product details display flat introduction, qualitative parameters, case studies and inquiry context', async ({ page, request }, info) => {
  const product = products.find(p => p.slug === 'efd-f1560')!
  await page.goto('/products/efd-f1560')
  await expect(page.locator('.product-detail-simple > section')).toHaveCount(4)
  await expect(page.getByRole('navigation', { name: '产品详情导航' }).getByRole('link')).toHaveCount(3)
  await expect(page.locator('.content-disclosure')).toHaveCount(0)
  await expect(page.locator('.detail-lead')).toContainText(product.description)
  await expect(page.locator('#introduction .product-intro-card').first()).toBeVisible()
  await expect(page.locator('#parameters .spec-consult-banner')).toContainText('索取技术规格书')
  await expect(page.locator('#cases .product-case-card')).toHaveCount(3)
  const download = await request.get('/downloads/efd-f1560')
  expect(download.status()).toBe(404)
  await noOverflow(page)
  await visibleImagesLoaded(page)
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  await page.screenshot({ path: info.outputPath('product.png'), fullPage: true })
  await page.getByRole('link', { name: '咨询该产品', exact: true }).click()
  await expect(page).toHaveURL(/\/contact\?intent=product&mode=quote&subject=.*#inquiry-form$/)
  expect(new URL(page.url()).searchParams.get('mode')).toBe('quote')
  expect(new URL(page.url()).searchParams.get('subject')).toContain(product.title)
  // Preview is the default fixture. Opt in explicitly when testing a seeded, available CMS.
  if (process.env.PLAYWRIGHT_INQUIRY_MODE === 'database') {
    await page.locator('#inquiry-form button[type="submit"]').click()
    await expect(page.locator('#inquiry-name')).toBeFocused()
    await expect(page.locator('input[name=consent]')).toHaveAttribute('aria-invalid', 'true')
    await expect(page.locator('input[name=mode]')).toHaveValue('quote')
    expect(await page.getByLabel('要报价的产品或配置', { exact: true }).inputValue()).toContain(product.title)
    await expect(page.locator('input[name=intent]')).toHaveValue('product')
    await expect(page.getByLabel('补充说明（选填）', { exact: true })).not.toHaveAttribute('required', '')
    await page.getByLabel('您的姓名 *', { exact: true }).fill('自动化验收')
    await page.getByLabel('联系电话 / 邮箱 *', { exact: true }).fill('test@example.com')
    await expect(page.getByRole('button', { name: '提交需求', exact: true })).toBeEnabled()

    // The legacy general enquiry keeps its own labels and editable intent.
    await page.goto('/contact?intent=product&subject=' + encodeURIComponent(product.title) + '#inquiry-form')
    await expect(page.locator('input[name=mode]')).toHaveValue('general')
    expect(await page.getByLabel('关注的产品 / 方案', { exact: true }).inputValue()).toContain(product.title)
    await expect(page.getByLabel('需求类型 *', { exact: true })).toHaveValue('product')
    await page.getByLabel('您的姓名 *', { exact: true }).fill('自动化验收')
    await page.getByLabel('联系电话 / 邮箱 *', { exact: true }).fill('test@example.com')
    await page.getByLabel('需求说明 *', { exact: true }).fill('测试产品咨询预填与表单可用状态，不提交。')
    await expect(page.getByRole('button', { name: '提交需求', exact: true })).toBeEnabled()
  } else {
    const unavailable = page.locator('.inquiry-unavailable')
    await expect(unavailable).toContainText('在线咨询暂不可用')
    await expect(unavailable.locator('a[href^="tel:"]')).toBeVisible()
    await expect(unavailable.locator('a[href^="mailto:"]')).toBeVisible()
    await expect(page.locator('form.inquiry-form')).toHaveCount(0)
    await expect(page.getByRole('button', { name: '提交需求', exact: true })).toHaveCount(0)
  }
})

test('solutions retain three sections, implementation disclosure and old detail routes', async ({ page, request }, info) => {
  await page.goto('/solutions')
  const links = page.locator('.industry-grid > a')
  await expect(links).toHaveCount(solutionSeeds.length + 1)
  await expect(page.locator('.school-solutions-feature')).toHaveCount(1)
  const solutionLinks = await links.evaluateAll(nodes => nodes.map(node => node.getAttribute('href')))
  expect(solutionLinks.slice(0, 6)).toEqual([
    ...industrySlugs.slice(0, 4).map(slug => `/solutions/${slug}`),
    '/solutions/school-food-safety',
    '/solutions/testing-equipment',
  ])
  await expect(page.locator('.industry-item--school')).toHaveAttribute('href', '/solutions/school-food-safety')
  await expect(page.locator('main a[href="/solutions/photocatalytic-deodorization"]')).toBeVisible()
  await page.locator('main a[href="/solutions/food-safety"]').click()
  await expect(page.locator('.solution-simple > section')).toHaveCount(3)
  await expect(page.getByRole('heading', { name: '解决什么问题', exact: true })).toBeVisible()
  await expect(page.getByRole('heading', { name: '提供什么', exact: true })).toBeVisible()
  await page.locator('.solution-details > summary').click()
  await expect(page.locator('.implementation-path')).toBeVisible()
  await noOverflow(page)
  await visibleImagesLoaded(page)
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  await page.screenshot({ path: info.outputPath('solution.png'), fullPage: true })
  for (const route of ['/solutions/custom-development', '/solutions/testing-equipment', '/cases/hydrogen-monitoring-research']) {
    expect((await request.get(route)).status(), route).toBe(200)
  }
})

test('solutions hero carousel switches slides without duplicating the background', async ({ page }) => {
  await page.goto('/solutions')
  const hero = page.locator('.solution-cinema')
  const next = hero.getByRole('button', { name: '下一条解决方案' })
  const previous = hero.getByRole('button', { name: '上一条解决方案' })
  await expect(hero.locator('h2')).toContainText('午餐的记录')
  await expect(hero.locator('.solution-cinema__count')).toHaveText('01 / 05')
  await next.click()
  await expect(hero.locator('h2')).toHaveText('公检行业')
  await expect(hero.locator('.solution-cinema__count')).toHaveText('02 / 05')
  await expect(hero.locator('.school-cinema__bg')).toHaveCount(1)
  await previous.click()
  await expect(hero.locator('h2')).toContainText('午餐的记录')
  await expect(hero.locator('.solution-cinema__count')).toHaveText('01 / 05')
  await expect(page.locator('.industry-item--school')).toBeVisible()
  await noOverflow(page)
})

test('about subnavigation, cases and mobile navigation remain reachable', async ({ page }, info) => {
  await page.goto('/about')
  const subnav = page.getByRole('navigation', { name: '关于我们', exact: true })
  await expect(subnav.getByRole('link')).toHaveCount(3)
  await subnav.getByRole('link', { name: '资质与合作', exact: true }).click()
  await expect(page.getByRole('heading', { name: '资质与合作', exact: true })).toBeVisible()
  await expect(subnav.getByRole('link', { name: '资质与合作', exact: true })).toHaveAttribute('aria-current', 'page')
  await noOverflow(page)
  // 确保技术与研发和新闻洞察独立为一级板块，不被关于二级导航干扰
  await page.goto('/research')
  await expect(page.getByRole('navigation', { name: '关于我们', exact: true })).toHaveCount(0)
  await page.goto('/insights')
  await expect(page.getByRole('navigation', { name: '关于我们', exact: true })).toHaveCount(0)
  await page.goto('/cases')
  expect(await page.locator('.case-grid article').count()).toBeGreaterThanOrEqual(2)
  await expect(page.locator('main a[href="/cases/hydrogen-monitoring-research"]')).toHaveCount(0)
  if (info.project.name === 'mobile') {
    await page.getByRole('button', { name: '打开导航', exact: true }).click()
    await page.getByRole('navigation', { name: '移动端导航', exact: true }).getByRole('link', { name: '产品中心', exact: true }).click()
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(page).toHaveURL(/\/products$/)
  } else {
    const mainNav = page.getByRole('navigation', { name: '主导航', exact: true })
    await expect(mainNav.getByRole('link')).toHaveCount(7)
    await expect(mainNav.getByRole('link', { name: '校园食安', exact: true })).toHaveCount(0)
    await expect(mainNav.getByRole('link', { name: '新闻洞察', exact: true })).toBeVisible()
    await expect(mainNav.getByRole('link', { name: '技术与研发', exact: true })).toBeVisible()
  }
})

test('language switch keeps the current page instead of jumping to the homepage', async ({ page }, info) => {
  const path = () => page.url().replace(/^https?:\/\/[^/]+/, '')
  await page.goto('/products')
  await page.waitForLoadState('networkidle')
  await page.locator('.lang-switch').first().click()
  await expect.poll(path).toBe('/en/products')
  // 客户端切换后旧页面树会短暂保留在 DOM 中，刷新后再校验服务端渲染结果
  await page.reload()
  await expect(page.locator('.page-heading h1')).toHaveText('Products')
  await expect(page.locator('.locale-notice')).toHaveCount(0)
  await page.locator('.lang-switch').first().click()
  await expect.poll(path).toBe('/products')
  await page.reload()
  await expect(page.locator('.page-heading h1')).toHaveText('产品中心')
  // 详情页同样保持当前页面
  await page.goto('/cases/huli-public-security-lab')
  await page.waitForLoadState('networkidle')
  await page.locator('.lang-switch').first().click()
  await expect.poll(path).toBe('/en/cases/huli-public-security-lab')
  await expect(page.locator('.locale-notice')).toHaveCount(0)
  await page.locator('.lang-switch').first().click()
  await expect.poll(path).toBe('/cases/huli-public-security-lab')
})

test('narrow and tablet layouts have no horizontal overflow', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop')
  for (const width of [320, 768]) {
    await page.setViewportSize({ width, height: 900 })
    for (const route of ['/', '/products', '/products/ptr-tof-ms-6500-vocs', '/solutions/public-security', '/about/qualifications']) {
      await page.goto(route)
      await noOverflow(page)
    }
  }
})
