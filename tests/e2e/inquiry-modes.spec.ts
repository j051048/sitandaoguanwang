import { expect, test } from '@playwright/test'

test('demo entry asks for a name and contact without a long request', async ({ page }) => {
  await page.goto('/contact?mode=demo')
  await expect(page.getByRole('heading', { name: '预约演示' })).toBeVisible()
  const form = page.locator('form.inquiry-form')
  await expect(form.locator('input[name="mode"]')).toHaveValue('demo')
  await expect(form.locator('input[name="name"]')).toHaveAttribute('required', '')
  await expect(form.locator('textarea[name="message"]')).not.toHaveAttribute('required', '')
  await expect(form.locator('select[name="intent"]')).toHaveCount(0)
})

test('device entry accepts no name but requires the existing-equipment note', async ({ page }) => {
  await page.goto('/contact?mode=device')
  const form = page.locator('form.inquiry-form')
  await expect(page.getByRole('heading', { name: '已有设备接入' })).toBeVisible()
  await expect(form.locator('input[name="name"]')).not.toHaveAttribute('required', '')
  await expect(form.locator('textarea[name="deviceNote"]')).toHaveAttribute('required', '')
  await expect(form.locator('input[name="mode"]')).toHaveValue('device')
})

test('plan entry keeps the scenario select on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/contact?mode=plan')
  await expect(page.getByRole('heading', { name: '按场景看方案' })).toBeVisible()
  const scenario = page.locator('select[name="scenario"]')
  await expect(scenario).toHaveAttribute('required', '')
  await expect(page.locator('form.inquiry-form input[name="mode"]')).toHaveValue('plan')
})
