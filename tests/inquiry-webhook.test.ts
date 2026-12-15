import assert from 'node:assert/strict'
import test from 'node:test'
import { followUpNotice, newInquiryNotice } from '../src/lib/inquiry-webhook'
import { scenarioText } from '../src/lib/inquiry-validation'

const item = {
  id: 42, reference: 'ZHZ-20261212-1234ABCD', mode: 'device', intent: 'product', status: 'working',
  createdAt: '2026-12-12T00:00:00.000Z', followUpAt: new Date('2026-12-12T08:30:00+08:00'),
  name: '客户姓名', subject: '客户输入主题', contact: 'example@verification.invalid', organization: '单位',
  deviceNote: '私有设备信息', scenario: '自填场景', selectorBrief: '内部选型信息', notes: '内部跟进',
  message: '留言', summary: '客户摘要', owner: { email: 'owner@verification.invalid', name: '员工姓名' },
  sourcePage: '/contact?name=private',
} as const

test('新咨询和回访使用独立的字段白名单，不传客户输入或经办人资料', () => {
  const meta = { reference: item.reference, mode: item.mode, adminPath: '/admin/collections/inquiries/42' }
  assert.deepEqual(newInquiryNotice(item), {
    key: item.reference, body: { ...meta, intent: 'product', createdAt: item.createdAt },
  })
  assert.deepEqual(followUpNotice(item).body, {
    kind: 'follow-up', count: 1,
    items: [{ ...meta, status: 'working', followUpAt: '2026-12-12T00:30:00.000Z' }],
  })
})

test('异常历史编号和分类不得进入通知内容和幂等键', () => {
  const legacy = { ...item, reference: 'private@verification.invalid', mode: 'private', intent: 'private', status: 'private' } as unknown as typeof item
  assert.equal(newInquiryNotice(legacy).key, 'ZHZ-ID-42')
  assert.doesNotMatch(JSON.stringify([newInquiryNotice(legacy), followUpNotice(legacy)]), /private/)
  assert.throws(() => newInquiryNotice({ ...item, id: NaN }))
})

test('新站 SD 编号作为通知幂等键，同时兼容旧 ZHZ 编号', () => {
  const current = { ...item, reference: 'SD-20261215-1234ABCD' }
  assert.equal(newInquiryNotice(current).key, current.reference)
  assert.equal(followUpNotice(current).body.items[0].reference, current.reference)
})

test('回访重试、同一时刻跨时区和跟进进度变化均保持同一幂等键，改期或换客户则不同', () => {
  const { key } = followUpNotice(item)
  assert.equal(key, followUpNotice({ ...item, status: 'new', followUpAt: new Date('2026-12-12T00:30:00Z') }).key)
  assert.notEqual(key, followUpNotice({ ...item, id: 43 }).key)
  assert.notEqual(key, followUpNotice({ ...item, followUpAt: new Date('2026-12-13T00:30:00Z') }).key)
})

test('咨询场景可读并保留自由输入', () => {
  assert.equal(scenarioText('food-safety'), '食品安全检测与监管')
  assert.equal(scenarioText('自建食堂'), '自建食堂')
  assert.equal(scenarioText('constructor'), 'constructor')
  assert.equal(scenarioText(null), '')
})
