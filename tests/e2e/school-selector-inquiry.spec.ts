import { test, expect } from '@playwright/test'
import { evaluate } from '../../src/lib/school-selector/rules'
import { selectionSchema } from '../../src/lib/school-selector/schema'
import { randomUUID } from 'node:crypto'

const env = process.env
// Never write to a deployment or a developer's normal CMS.
const isolated = Boolean(
  env.BACKEND_VERIFY_RUN_ID &&
  env.SEED_ADMIN_EMAIL === 'admin@verification.invalid' &&
  env.PLAYWRIGHT_BASE_URL === env.NEXT_PUBLIC_SITE_URL &&
  /^http:\/\/127\.0\.0\.1:\d+$/.test(env.PLAYWRIGHT_BASE_URL || '') &&
  env.NEXT_PUBLIC_SCHOOL_SELECTOR === '1',
)
test('isolated selector receipt, notification, retries, redaction and follow-up', async ({
  page,
  request,
  baseURL,
}, testInfo) => {
  test.skip(!isolated || testInfo.project.name === 'mobile', 'Isolated local CMS only')
  const origin = baseURL!
  const headers = { origin, 'x-verify-client-ip': '192.0.2.' + (20 + Math.floor(Math.random() * 180)) }
  const url = '/solutions/school-food-safety/selector'
  await page.setExtraHTTPHeaders({ 'x-verify-client-ip': headers['x-verify-client-ip'] })
  await page.goto(url + '#sample')
  const click = async (name: string) =>
    page.locator('.ss-app').getByRole('button', { name, exact: true }).click()
  await click('学校 / 幼儿园')
  await click('改造现有食堂')
  await click('单个场所')
  await click('下一步')
  await click('下一步')
  const groups = page.locator('.ss-app fieldset')
  await groups.first().getByRole('button', { name: '有', exact: true }).click()
  await groups.last().getByRole('button', { name: '没有', exact: true }).click()
  await click('查看初步建议')
  await click('请技术人员核对')
  await page.locator('#inquiry-contact').fill('selector-check@verification.invalid')
  await page.locator('#inquiry-device').fill('已有冷藏柜')
  await page.locator('#inquiry-message').fill('希望核对接口')
  await page.locator('#inquiry-form input[name=consent]').check()
  const [first] = await Promise.all([
    page.waitForResponse((r) => r.url() === origin + '/api/inquiry'),
    page.locator('#inquiry-form button[type=submit]').click(),
  ])
  expect(first.status()).toBe(201)
  const sent = first.request().postDataJSON()
  const { reference } = await first.json()
  await expect(page.locator('.ss-form code')).toHaveText(reference)
  await page.locator('.form-success button').click()
  await expect(page.locator('.ss-form > label input[type=checkbox]')).toBeVisible()
  const post = (data: unknown) => request.post('/api/inquiry', { headers, data })
  const replay = await post(sent)
  expect(replay.status()).toBe(200)
  expect((await replay.json()).reference).toBe(reference)
  const conflict = await post({ ...sent, selector: { ...sent.selector, source: 'home' } })
  expect(conflict.status()).toBe(409)
  expect((await conflict.json()).reference).toBeUndefined()
  const stale = await post({
    ...sent,
    requestId: randomUUID(),
    selector: { ...sent.selector, revision: 'stale' },
  })
  expect((await stale.json()).code).toBe('REVIEW_SELECTION')
  const forged = await post({ ...sent, requestId: randomUUID(), selector: { ...sent.selector, price: 1 } })
  expect(forged.status()).toBe(400)
  const detached = { ...sent, requestId: randomUUID(), selector: undefined }
  const both = await Promise.all([post(detached), post(detached)])
  expect(both.map((r) => r.status()).sort()).toEqual([200, 201])
  const other = (await both[0].json()).reference
  expect(other).toBe((await both[1].json()).reference)
  expect((await request.get('/api/inquiries?limit=1')).status()).toBeGreaterThanOrEqual(400)
  const login = await request.post('/api/users/login', {
    data: { email: env.SEED_ADMIN_EMAIL, password: env.SEED_ADMIN_PASSWORD },
  })
  const auth = { Authorization: 'JWT ' + (await login.json()).token }
  async function find(ref: string) {
    const r = await request.get('/api/inquiries?where[reference][equals]=' + ref, { headers: auth })
    return (await r.json()).docs[0]
  }
  await expect.poll(async () => (await find(reference)).notificationStatus).toBe('sent')
  const inquiry = await find(reference)
  expect(inquiry.selectorBrief).toContain('R02')
  expect(inquiry.message).toBe('希望核对接口')
  expect(inquiry.selectorDigest).toBeUndefined()
  expect((await find(other)).selectorBrief).toBeFalsy()
  const update = await request.post('/api/inquiries/action', {
    headers: auth,
    data: { id: inquiry.id, status: 'working', notes: '技术待复核' },
  })
  expect(update.ok()).toBeTruthy()
  const convert = () => request.post('/api/leads/convert', { headers: auth, data: { inquiryId: inquiry.id } })
  const lead = await convert()
  expect(lead.ok()).toBeTruthy()
  expect((await lead.json()).leadId).toBeTruthy()
  expect((await (await convert()).json()).existing).toBe(true)
  expect((await find(reference)).selectorBrief).toContain('R02')
  // The current CMS allows staff to read inquiries, but only admins can create leads.
  for (const role of ['editor', 'reviewer']) {
    const email = role + '-' + randomUUID() + '@verification.invalid'
    const user = await request.post('/api/users', {
      headers: auth,
      data: { name: 'Selector ' + role, role, email, password: env.SEED_ADMIN_PASSWORD },
    })
    expect(user.ok()).toBeTruthy()
    const login = await request.post('/api/users/login', {
      data: { email, password: env.SEED_ADMIN_PASSWORD },
    })
    const session = await login.json()
    expect(session.user.role).toBe(role)
    const staff = { Authorization: 'JWT ' + session.token }
    const record = await (await request.get('/api/inquiries/' + inquiry.id, { headers: staff })).json()
    expect(record.selectorBrief).toContain('R02')
    expect(record.selectorDigest).toBeUndefined()
    const denied = await request.post('/api/leads/convert', {
      headers: staff,
      data: { inquiryId: inquiry.id },
    })
    expect(denied.status()).toBe(403)
  }
  // Keep cookie auth consistent with the admin token for the isolated publication checks.
  await request.post('/api/users/login', {
    data: { email: env.SEED_ADMIN_EMAIL, password: env.SEED_ADMIN_PASSWORD },
  })
  // Verify isolation of unpublished edits and idempotency across a real withdrawal.
  const snapshot = async () => (await request.get('/api/school-selector/catalog')).json()
  const before = await snapshot()
  const product = before.models[0]
  expect(product).toBeTruthy()
  const lookup = await request.get('/api/products?where[slug][equals]=' + product.slug, { headers: auth })
  const id = (await lookup.json()).docs[0].id
  const patch = (data: unknown, draft = false) =>
    request.patch('/api/products/' + id + (draft ? '?draft=true' : ''), { headers: auth, data })
  const input = selectionSchema.parse({ ...sent.selector.input, goals: ['test'], answers: { test: 'no' } })
  const recommendation = {
    ...sent,
    mode: 'plan',
    intent: 'solution',
    scenario: 'school',
    deviceNote: '',
    requestId: randomUUID(),
    selector: { input, source: 'school', revision: evaluate(input, before).revision },
  }
  const created = await post(recommendation)
  expect(created.status()).toBe(201)
  const previous = (await created.json()).reference
  try {
    expect((await patch({ model: 'SELECTOR-UNRELEASED', _status: 'draft' }, true)).ok()).toBeTruthy()
    expect((await snapshot()).models).toEqual(before.models)
    expect((await patch({ _status: 'draft' })).ok()).toBeTruthy()
    expect((await snapshot()).models).not.toContainEqual(expect.objectContaining({ slug: product.slug }))
    const changed = await post({ ...recommendation, requestId: randomUUID() })
    expect(changed.status()).toBe(409)
    expect((await changed.json()).code).toBe('REVIEW_SELECTION')
    const retry = await post(recommendation)
    expect(retry.status()).toBe(200)
    expect((await retry.json()).reference).toBe(previous)
  } finally {
    expect((await patch({ model: product.model, _status: 'published' })).ok()).toBeTruthy()
    expect((await snapshot()).models).toContainEqual(expect.objectContaining({ slug: product.slug }))
  }
})
