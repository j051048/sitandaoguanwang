import assert from 'node:assert/strict'
import test from 'node:test'
import { randomUUID } from 'node:crypto'
import { inquirySchema, inquirySummary, normalizeInquiryMode } from '../src/lib/inquiry-validation'

const base = { requestId: randomUUID(), contact: '13800138000', consent: true }

test('general keeps the legacy contract: name and a 10-character message are required', () => {
  assert.equal(inquirySchema.safeParse({ ...base }).success, false)
  assert.equal(inquirySchema.safeParse({ ...base, name: '林工', message: '太短' }).success, false)
  assert.equal(inquirySchema.safeParse({ ...base, name: '林工', message: '这是一条足够长度的需求说明。' }).success, true)
})

test('demo and quote only ask for contact details, name and object context', () => {
  assert.equal(inquirySchema.safeParse({ ...base, mode: 'demo', name: '林工' }).success, true)
  assert.equal(inquirySchema.safeParse({ ...base, mode: 'demo' }).success, false)
  assert.equal(inquirySchema.safeParse({ ...base, mode: 'quote', name: '林工' }).success, false)
  assert.equal(inquirySchema.safeParse({ ...base, mode: 'quote', name: '林工', subject: '智能留样秤' }).success, true)
})

test('device entry lets the customer skip the name but requires the existing-equipment note', () => {
  assert.equal(inquirySchema.safeParse({ ...base, mode: 'device', deviceNote: '已有后厨摄像头，型号不清楚' }).success, true)
  assert.equal(inquirySchema.safeParse({ ...base, mode: 'device' }).success, false)
})

test('plan entry requires a scenario and accepts an optional name', () => {
  assert.equal(inquirySchema.safeParse({ ...base, mode: 'plan', scenario: 'primary-secondary' }).success, true)
  assert.equal(inquirySchema.safeParse({ ...base, mode: 'plan', name: '林工' }).success, false)
})

test('unknown modes fall back to general instead of rejecting the request', () => {
  assert.equal(normalizeInquiryMode(undefined), 'general')
  assert.equal(normalizeInquiryMode('something-else'), 'general')
  assert.equal(normalizeInquiryMode('device'), 'device')
  assert.equal(inquirySchema.safeParse({ ...base, mode: 'blog', name: '林工', message: '这是一条足够长度的需求说明。' }).success, true)
})

test('summary is a short system note that never copies the customer message', () => {
  const summary = inquirySummary({ mode: 'device', subject: '留样柜', scenario: 'central-kitchen', deviceNote: '已有冷藏柜' })
  assert.ok(summary.length <= 500)
  assert.match(summary, /已有设备接入/)
  assert.match(summary, /留样柜/)
  assert.match(summary, /中央厨房/)
  assert.doesNotMatch(summary, /13800138000/)
})
