import { expect, test } from '@playwright/test'

test('咨询校验下载失败可重试，连点与回执丢失均保留请求标识', async ({ page }) => {
  test.skip(process.env.PLAYWRIGHT_INQUIRY_MODE !== 'database', '需要启用咨询的生产构建')
  const ids: string[] = []
  await page.route('**/api/inquiry', async route => {
    ids.push(route.request().postDataJSON().requestId)
    if (ids.length === 1) return route.abort()
    await route.fulfill({ json: { reference: 'QA-RETRY' } })
  })
  await page.goto('/contact?mode=device')
  const form = page.locator('form.inquiry-form')
  const button = form.locator('[type=submit]')
  await expect(button).toBeEnabled()
  const contact = form.locator('[name=contact]')
  await contact.fill('test@example.invalid')
  await form.locator('[name=deviceNote]').fill('两台演示设备接入')
  await form.locator('[name=consent]').check()
  const chunks = '**/_next/static/chunks/*.js*'
  await page.route(chunks, route => route.abort())
  await button.click()
  await expect(form.getByRole('alert')).toContainText('尚未发出')
  await expect(contact).toHaveValue('test@example.invalid')
  expect(ids).toHaveLength(0)
  await page.unroute(chunks)
  // Two submit events in one turn, before React has painted the disabled button.
  await form.evaluate(node => {
    for (let i = 0; i < 2; i++) node.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
  })
  await expect(form.getByRole('alert')).toContainText('无法确认')
  expect(ids).toHaveLength(1)
  await button.click()
  await expect(page.locator('.form-success')).toContainText('QA-RETRY')
  expect(ids[0]).toBeTruthy()
  expect(ids).toEqual([ids[0], ids[0]])
})
