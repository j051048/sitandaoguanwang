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
      category: 'rapid-testing', model: 'QA-02', evidence: '验收用例', imagePath: '/images/efd-f-pro.webp', _status: 'draft' },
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
