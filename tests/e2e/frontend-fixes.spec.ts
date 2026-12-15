import { expect, test } from '@playwright/test'
import products from '../../src/data/products.json' with { type: 'json' }

// These catalogue tests use the committed preview / seeded-CMS fixture.
const laboratoryProductCount = products.filter(product => product.category === 'laboratory').length

test('English search finds popular topics and language switch retains query', async ({ page }) => {
  for (const term of ['food', 'agriculture', 'water', 'digital']) {
    await page.goto(`/en/search?q=${term}`)
    await expect(page.locator('.search-results > a').first()).toBeVisible()
    await expect(page.locator('.locale-notice')).toHaveCount(0)
  }
  await page.getByRole('link', { name: 'Switch to Chinese', exact: true }).first().click()
  await expect(page).toHaveURL(/\/search\?q=digital$/)
  await expect(page.getByRole('textbox', { name: '搜索关键词' })).toHaveValue('digital')
})

test('comparison is translated, limits additions immediately and preserves repeated selections across language switches', async ({ page }) => {
  await page.goto('/en/compare?product=efd-f1560&product=efd-f600#compare-picker')
  await expect(page.locator('.comparison thead')).toContainText(/food/i)
  await expect(page.locator('.comparison-fieldset input:checked')).toHaveCount(2)
  await page.locator('.comparison-fieldset input[type=checkbox]:not(:checked)').first().check()
  await expect(page.locator('.comparison-fieldset input:checked')).toHaveCount(3)
  expect(await page.locator('.comparison-fieldset input:disabled').count()).toBeGreaterThan(0)
  await page.getByRole('checkbox', { name: 'Show differences only' }).check()
  await expect(page.locator('.comparison tbody tr:not(.comparison-different)')).toHaveCount(1)
  await page.getByRole('link', { name: 'Switch to Chinese', exact: true }).first().click()
  await expect(page).toHaveURL(/\/compare\?product=.*#compare-picker$/)
  await expect(page.locator('.comparison-fieldset input:checked')).toHaveCount(3)
  // Let the client-side language navigation settle before a full document navigation.
  await page.waitForLoadState('networkidle')
  const params = new URL(page.url()).searchParams.getAll('product')
  expect(params).toContain('efd-f1560')
  expect(params).toContain('efd-f600')
  await page.goto('/compare?product=efd-f1560&product=efd-f600#compare-picker')
  const categorySelect = page.locator('.comparison-category select')
  await expect(categorySelect).toHaveAttribute('aria-label', '产品分类')
  await categorySelect.selectOption('laboratory')
  await expect(page.locator('.comparison-fieldset label')).toHaveCount(laboratoryProductCount)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true)
})

test('combination filter empty state can remove just the industry filter', async ({ page }) => {
  await page.goto('/products/category/laboratory?solution=public-security')
  await expect(page.locator('.empty')).toContainText('当前筛选组合无匹配产品')
  await page.getByRole('link', { name: '撤销行业筛选' }).click()
  await expect(page.locator('.results-bar')).toContainText(`共 ${laboratoryProductCount} 款产品`)
})

test('product detail renders flat overview cards, sanitized qualitative specs and case demonstrations', async ({ page }) => {
  await page.goto('/products/efd-f-pro')
  await expect(page.locator('details.content-disclosure')).toHaveCount(0)
  await expect(page.locator('.detail-lead')).toBeVisible()
  await expect(page.locator('#introduction .product-intro-card')).toHaveCount(6)
  // 确保敏感招标参数（如芯片型号、波长数值、控温精度等）不再公开展示
  const bodyText = await page.locator('main').innerText()
  expect(bodyText).not.toContain('TCD1208')
  expect(bodyText).not.toContain('±0.1℃')
  expect(bodyText).not.toContain('640nm')
  // 确保规格概览精简克制且应用案例示范正常渲染并可跳转
  expect(await page.locator('#parameters tbody tr').count()).toBeLessThanOrEqual(7)
  const firstCase = page.locator('#cases .product-case-card h3 a').first()
  await expect(firstCase).toBeVisible()
  await firstCase.click()
  await expect(page).toHaveURL(/\/cases\/[a-z0-9-]+$/)
})

test('school food-safety equipment category aggregates campus terminals, platform and canteen testers with dedicated detail pages', async ({ page }) => {
  await page.goto('/products')
  const catLink = page.locator('.category-list a[href="/products/category/smart-terminals"]')
  await expect(catLink).toContainText('校园食安设备')
  await catLink.click()
  await expect(page).toHaveURL(/\/products\/category\/smart-terminals$/)
  await expect(page.getByRole('heading', { name: '校园食安设备', exact: true })).toBeVisible()
  await expect(page.locator('.product-card').filter({ hasText: '智能晨检仪' })).toBeVisible()
  await expect(page.locator('.product-card').filter({ hasText: '一体式智能留样工作站' })).toBeVisible()
  await expect(page.locator('.product-card').filter({ hasText: '阳光智慧食堂监管平台' })).toBeVisible()
  await expect(page.locator('.product-card').filter({ hasText: '智能食药综合分析仪' })).toBeVisible()

  await page.locator('.product-card').filter({ hasText: '一体式智能留样工作站' }).locator('h3 a').click()
  await expect(page).toHaveURL(/\/products\/school-sample-workstation$/)
  await expect(page.getByRole('heading', { name: '一体式智能留样工作站' })).toBeVisible()
  await expect(page.locator('#introduction .product-intro-card').first()).toBeVisible()
  await expect(page.locator('#cases .product-case-card')).toHaveCount(3)
})
