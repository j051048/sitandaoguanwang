import { test, expect } from '@playwright/test'
import { randomUUID } from 'node:crypto'

const env = process.env
const isolated = Boolean(
  env.BACKEND_VERIFY_RUN_ID &&
  env.SEED_ADMIN_EMAIL === 'admin@verification.invalid' &&
  env.PLAYWRIGHT_BASE_URL === env.NEXT_PUBLIC_SITE_URL &&
  /^http:\/\/127\.0\.0\.1:\d+$/.test(env.PLAYWRIGHT_BASE_URL || ''),
)

test('设备接入和场景咨询没有补充留言时，收件箱与跟进单保留需求', async ({ page, baseURL }, testInfo) => {
  test.skip(!isolated || baseURL !== env.NEXT_PUBLIC_SITE_URL, '仅在专用临时数据库执行')
  const mobile = testInfo.project.name.includes('mobile')
  const contact = 'detail-' + randomUUID() + '@verification.invalid'
  const equipment = '两台留样柜需要接入 ' + randomUUID().slice(0, 8)
  const submit = async (data: object) => {
    const response = await page.request.post('/api/inquiry', {
      headers: { Origin: baseURL!, 'x-verify-client-ip': mobile ? '198.51.100.71' : '198.51.100.70' },
      data: { requestId: randomUUID(), message: '', contact, consent: true, sourcePage: '/contact', ...data },
    })
    expect(response.status()).toBe(201)
    return (await response.json()).reference as string
  }
  const device = await submit({ mode: 'device', deviceNote: equipment })
  const plan = await submit({ mode: 'plan', scenario: 'food-safety' })
  const login = await page.request.post('/api/users/login', {
    data: { email: env.SEED_ADMIN_EMAIL, password: env.SEED_ADMIN_PASSWORD },
  })
  expect(login.ok()).toBeTruthy()
  for (const [ref, text] of [[device, equipment], [plan, '食品安全检测与监管']]) {
    await page.goto('/admin/inquiries', { waitUntil: 'domcontentloaded' })
    const search = page.getByPlaceholder('搜索编号、姓名、单位或需求').filter({ visible: true })
    await expect(search).toHaveCount(1)
    await search.fill(text)
    const row = page.locator('.zhz-inquiry-list .zhz-inquiry-item').filter({ hasText: ref }).filter({ visible: true })
    await expect(row).toHaveCount(1)
    await row.click()
    const detail = page.locator('.zhz-inquiry-detail')
    await expect(detail.locator('.zhz-inquiry-details')).toContainText(text)
    await expect(detail.getByText(/同一联系方式另有 1 条咨询/)).toBeVisible()
    await expect(detail.getByRole('link', { name: '安排回访与填写处理结果' })).toBeVisible()
    await expect(detail).not.toContainText('客户没有填写需求说明')
    await expect(detail.locator('a[href^="mailto:"]')).toHaveText(contact)
    await detail.getByText('系统摘要（自动生成）').click()
    await expect(detail.locator('details[open]')).toContainText(text)
    await detail.getByRole('button', { name: '转为线索' }).click()
    const link = detail.locator('a[href^="/admin/collections/leads/"]')
    await expect(link).toBeVisible()
    await link.click()
    await expect(page).toHaveURL(/\/admin\/collections\/leads\/\d+/)
    await expect(page.locator('.zhz-inquiry-details')).toContainText(text)
    await page.reload({ waitUntil: 'domcontentloaded' })
    await expect(page.locator('.zhz-inquiry-details')).toContainText(text)
  }
})
