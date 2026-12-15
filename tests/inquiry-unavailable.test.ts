import assert from 'node:assert/strict'
import test from 'node:test'
import { randomUUID } from 'node:crypto'
import { POST } from '../src/app/api/inquiry/route'
import { createInquiryRequestId, inquirySchema } from '../src/lib/inquiry-validation'

test('createInquiryRequestId produces schema-valid UUIDs even when crypto.randomUUID is unavailable', () => {
  const sample = (requestId: string) => inquirySchema.safeParse({
    requestId, name: '林工', contact: '13800138000', intent: 'solution',
    message: '这是一条用于验证唯一请求标识格式的咨询说明。', consent: true,
  })
  assert.equal(sample(createInquiryRequestId()).success, true)
  const originalCrypto = globalThis.crypto
  Object.defineProperty(globalThis, 'crypto', { configurable: true, value: { getRandomValues: originalCrypto.getRandomValues.bind(originalCrypto) } })
  try {
    const fallbackId = createInquiryRequestId()
    assert.equal(sample(fallbackId).success, true)
  } finally {
    Object.defineProperty(globalThis, 'crypto', { configurable: true, value: originalCrypto })
  }
})

test('inquiry route returns controlled 503 before any database call for unavailable configuration', async () => {
  const keys = ['NODE_ENV', 'DATABASE_URL', 'PAYLOAD_SECRET', 'VERCEL', 'INQUIRY_TRUSTED_PROXY_HEADER', 'NEXT_PUBLIC_SITE_URL'] as const
  const original = Object.fromEntries(keys.map(key => [key, process.env[key]]))
  Object.assign(process.env, { NODE_ENV: 'production', DATABASE_URL: 'postgresql://unused.invalid/never_connect', PAYLOAD_SECRET: '', VERCEL: '', INQUIRY_TRUSTED_PROXY_HEADER: 'x-real-ip', NEXT_PUBLIC_SITE_URL: 'http://localhost:3399' })
  const request = () => new Request('http://localhost:3399/api/inquiry', { method: 'POST', headers: { Origin: 'http://localhost:3399', Host: 'localhost:3399', 'Content-Type': 'application/json' }, body: JSON.stringify({ requestId: randomUUID(), name: 'Test', contact: 'test@example.invalid', intent: 'product', message: 'A valid inquiry used only for configuration checks.', consent: true }) })
  try {
    assert.equal((await POST(request())).status, 503)
    process.env.PAYLOAD_SECRET = 'unit-test-only'
    // Missing trusted header also fails before getCMS can connect.
    assert.equal((await POST(request())).status, 503)
    process.env.INQUIRY_TRUSTED_PROXY_HEADER = ''
    assert.equal((await POST(request())).status, 503)
    process.env.DATABASE_URL = ''
    assert.equal((await POST(request())).status, 503)
  } finally {
    for (const key of keys) {
      if (original[key] === undefined) delete process.env[key]
      else Object.assign(process.env, { [key]: original[key] })
    }
  }
})
