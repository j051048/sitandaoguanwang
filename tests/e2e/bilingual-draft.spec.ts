import { test, expect } from '@playwright/test'
import { randomUUID } from 'node:crypto'

test('中英对照折叠后保留输入，连续两次自动保存后仍可读取', async ({ page, baseURL }) => {
  const env = process.env
  test.skip(!env.BACKEND_VERIFY_RUN_ID || env.SEED_ADMIN_EMAIL !== 'admin@verification.invalid' ||
    !/^http:\/\/127\.0\.0\.1:\d+$/.test(baseURL || '') || baseURL !== env.NEXT_PUBLIC_SITE_URL, '只在隔离环境运行')
  const login = await page.request.post('/api/users/login', {
    data: { email: env.SEED_ADMIN_EMAIL, password: env.SEED_ADMIN_PASSWORD },
  })
  expect(login.ok()).toBeTruthy()
  const headers = { Authorization: 'JWT ' + (await login.json()).token }
  const response = await page.request.post('/api/products?draft=true', {
    headers, data: { title: '双语校验稿', description: '本品仅供隔离环境验证编辑流程。', slug: 'translation-' + randomUUID(),
      category: 'food-safety', model: 'QA-02', evidence: '验收用例', imagePath: '/spaq/brand/hero-buoy.webp', _status: 'draft' },
  })
  expect(response.ok()).toBeTruthy()
  const id = (await response.json()).doc.id
  const path = '/api/products/' + id
  const read = async () => (await page.request.get(path + '?draft=true&depth=0', { headers })).json()
  try {
    await page.goto('/admin/collections/products/' + id, { waitUntil: 'domcontentloaded' })
    page.setDefaultTimeout(8000)
    const toggle = page.locator('.collapsible__toggle-wrap').filter({ hasText: '中英对照与英文编辑' }).locator('button.collapsible__toggle')
    const title = page.locator('textarea#field-englishTitle')
    await expect(toggle).toBeVisible()
    if (!await title.isVisible()) await toggle.click()
    await expect(title).toBeVisible()
    await title.fill('Sample for review')
    await toggle.click()
    await toggle.click()
    await expect(title).toHaveValue('Sample for review')
    await expect.poll(async () => (await read()).englishTitle).toBe('Sample for review')
    await page.locator('textarea#field-englishDescription').fill('Second revision')
    await expect.poll(async () => (await read()).englishDescription).toBe('Second revision')
    expect((await read()).title).toBe('双语校验稿')
    expect((await read())._status).toBe('draft')
  } finally {
    await page.request.delete(path, { headers }).catch(() => undefined)
  }
})

test('参数逐行英文覆盖整页替换稿，缺译时英文页给出提示', async ({ page, baseURL }) => {
  const env = process.env
  test.skip(!env.BACKEND_VERIFY_RUN_ID || env.SEED_ADMIN_EMAIL !== 'admin@verification.invalid' ||
    !/^http:\/\/127\.0\.0\.1:\d+$/.test(baseURL || '') || baseURL !== env.NEXT_PUBLIC_SITE_URL, '只在隔离环境运行')
  const login = await page.request.post('/api/users/login', {
    data: { email: env.SEED_ADMIN_EMAIL, password: env.SEED_ADMIN_PASSWORD },
  })
  expect(login.ok()).toBeTruthy()
  const headers = { Authorization: 'JWT ' + (await login.json()).token }
  const slug = 'translation-parameters-' + randomUUID()
  const created = await page.request.post('/api/products', {
    headers,
    data: {
      title: '参数译文校验稿',
      description: '本品仅供隔离环境验证参数译文与缺译提示。',
      slug,
      category: 'food-safety',
      model: 'QA-03',
      coverAlt: '产品外观校验', coverAltEn: 'Verified equipment photo',
      seoTitleEn: 'Validated bilingual product', seoDescriptionEn: 'Verified bilingual description',
      evidence: '验收用例',
      imagePath: '/spaq/brand/hero-buoy.webp',
      parameters: [{ label: '量程', value: '0-10 mg/kg', labelEn: 'Testing range', valueEn: '0-10 mg/kg' }],
      _status: 'published',
    },
  })
  expect(created.ok()).toBeTruthy()
  const id = (await created.json()).doc.id
  const path = '/api/products/' + id
  try {
    await expect.poll(async () => (await page.request.get('/en/products/' + slug)).text(), { timeout: 15000 }).toContain('Testing range')
    const english = await (await page.request.get('/en/products/' + slug)).text()
    expect(english).toContain('0-10 mg/kg')
    expect(english).not.toContain('参数暂未提供英文')

    await page.goto('/en/products/' + slug)
    await expect(page).toHaveTitle(/Validated bilingual product/)
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', 'Verified bilingual description')
    await expect(page.locator('.product-detail-image img')).toHaveAttribute('alt', 'Verified equipment photo')
    await page.goto('/products/' + slug)
    await expect(page.locator('.product-detail-image img')).toHaveAttribute('alt', '产品外观校验')
    const cleared = await page.request.patch(path, {
      headers, data: { parameters: [{ label: '量程', value: '0-10 mg/kg', labelEn: '', valueEn: '' }] },
    })
    expect(cleared.ok()).toBeTruthy()
    await expect.poll(async () => (await page.request.get('/en/products/' + slug)).text(), { timeout: 15000 })
      .toContain('1 项参数暂未提供英文，页面按中文原文显示。')
    const fallback = await (await page.request.get('/en/products/' + slug)).text()
    expect(fallback).toContain('量程')
    expect(fallback).not.toContain('Testing range')

    const seo = await page.request.patch(path, {
      headers,
      data: { seoTitleEn: 'Parameter translation check', seoDescriptionEn: 'Isolated verification page for parameters.' },
    })
    expect(seo.ok()).toBeTruthy()
    await expect.poll(async () => (await page.request.get('/en/products/' + slug)).text(), { timeout: 15000 })
      .toContain('<title>Parameter translation check')
  } finally {
    await page.request.delete(path, { headers }).catch(() => undefined)
  }
})
