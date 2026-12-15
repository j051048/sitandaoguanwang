import { expect, test } from '@playwright/test'

const path = '/solutions/school-food-safety'

test('the school day timeline switches roles and keeps a no-js fallback', async ({ page }) => {
  await page.goto(path)
  const timeline = page.locator('.school-day')
  await expect(timeline).toHaveAttribute('data-enhanced', '', { timeout: 10000 })
  await expect(timeline).toHaveAttribute('data-role', 'school')
  await expect(timeline.locator('.school-day__item')).toHaveCount(8)
  await expect(timeline.locator('.school-day__item a[href*="school-kitchen#"]')).toHaveCount(8)
  await expect(page.locator('#school-day a[href*="mode=demo"]')).toHaveCount(1)

  const visibleRole = () => timeline.locator('.school-day__roles > div:visible')
  await expect(visibleRole()).toHaveCount(8)
  await expect(visibleRole().first().locator('dt')).toHaveText('学校执行')

  await page.getByRole('tab', { name: '监管查看' }).click()
  await expect(timeline).toHaveAttribute('data-role', 'regulator')
  await expect(visibleRole().first().locator('dt')).toHaveText('监管查看')

  await page.getByRole('tab', { name: '监管查看' }).press('End')
  await expect(timeline).toHaveAttribute('data-role', 'parent')
  await expect(page.getByRole('tab', { name: '家长公开' })).toBeFocused()

  await page.getByRole('tab', { name: '学校执行' }).press('ArrowLeft')
  await expect(timeline).toHaveAttribute('data-role', 'parent')
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })
  test('the timeline keeps every role note readable', async ({ page }) => {
    await page.goto(path)
    const timeline = page.locator('.school-day')
    await expect(timeline).not.toHaveAttribute('data-enhanced', '')
    await expect(timeline.locator('.school-day__roles > div:visible')).toHaveCount(24)
    await expect(timeline.locator('.school-day__item')).toHaveCount(8)
  })
})

test('the guide anchors used by the timeline exist', async ({ page }) => {
  await page.goto('/support/school-kitchen')
  for (const id of ['testing', 'retention', 'menu', 'patrol']) {
    await expect(page.locator('#' + id)).toHaveCount(1)
  }
})

test('the ten questions section answers in place and links onward', async ({ page }) => {
  await page.goto('/solutions/school-food-safety#school-questions')
  const section = page.locator('#school-questions')
  await expect(section.locator('details')).toHaveCount(10)
  const first = section.locator('details').first()
  await expect(first).not.toHaveAttribute('open', '')
  await first.locator('summary').click()
  await expect(first).toHaveAttribute('open', '')
  await expect(first.locator('.school-q__boundary')).toContainText('边界')
  await expect(first.getByRole('link')).toHaveAttribute('href', '/solutions/school-food-safety')
})

test('the home page shows the school kit section between applications and products', async ({ page }) => {
  await page.goto('/')
  const section = page.locator('.home-school')
  await expect(section).toHaveCount(1)
  await expect(section.getByRole('heading', { level: 2 })).toHaveText('一间食堂，六类设备，一份台账')
  await expect(section.locator('.home-school__devices li')).toHaveCount(6)
  await expect(section.locator('.home-school__steps li')).toHaveCount(4)
  await expect(page.locator('.contact-band')).toHaveCount(1)
})
