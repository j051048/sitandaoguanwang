import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { schoolGroupInquiryHref, schoolGroupKindLabel, schoolGroupText, schoolSolutionGroups } from '../src/data/school-solution-groups'

const products = JSON.parse(readFileSync(new URL('../src/data/products.json', import.meta.url), 'utf8')) as Array<{ slug: string }>
const slugs = new Set(products.map((product) => product.slug))

test('six stable groups cover platform, retention, testing, screening, vision and environment', () => {
  assert.deepEqual(
    schoolSolutionGroups.map((group) => group.key),
    ['platform', 'retention', 'rapid-test', 'morning', 'vision', 'environment'],
  )
  assert.deepEqual(schoolSolutionGroups.map((group) => group.order), [1, 2, 3, 4, 5, 6])
  assert.equal(new Set(schoolSolutionGroups.map((group) => group.key)).size, 6)
})

test('every group has both languages and a concrete scene', () => {
  for (const group of schoolSolutionGroups) {
    for (const text of [group.zh, group.en]) {
      assert.ok(text.name.length > 3, group.key)
      assert.ok(text.capability.length > 10, group.key)
      assert.ok(text.scene.length > 5, group.key)
    }
    assert.ok(group.sources.length > 0, group.key)
    for (const source of group.sources) {
      assert.ok(source.href.startsWith('/'), `${group.key} source must stay on site`)
      assert.ok(source.href.length < 120)
      assert.ok(!/^\/\/|^https?:/.test(source.href))
    }
  }
})

test('product slugs only point at real catalogue entries', () => {
  const linked = new Set(schoolSolutionGroups.flatMap((group) => group.productSlugs))
  assert.ok(linked.size >= 3)
  for (const slug of linked) assert.ok(slugs.has(slug), `unknown product slug ${slug}`)
  assert.deepEqual(schoolSolutionGroups.find((group) => group.key === 'platform')?.productSlugs, ['school-food-safety-platform', 'device-data-platform'])
  assert.deepEqual(schoolSolutionGroups.find((group) => group.key === 'rapid-test')?.productSlugs, ['efd-f1150', 'efd-f1560'])
})

test('groups without a confirmed model stay integrable instead of inventing SKUs', () => {
  for (const group of schoolSolutionGroups.filter((item) => item.productSlugs.length === 0)) {
    assert.equal(group.kind, 'integration', `${group.key} should not claim a device we do not sell`)
  }
  assert.equal(schoolSolutionGroups.find((group) => group.key === 'platform')?.kind, 'platform')
  assert.equal(schoolSolutionGroups.find((group) => group.key === 'rapid-test')?.kind, 'device')
})

test('labels and inquiry links are bilingual and carry the group key', () => {
  assert.equal(schoolGroupKindLabel('platform', 'zh'), '平台能力')
  assert.equal(schoolGroupKindLabel('device', 'zh'), '在售设备')
  assert.equal(schoolGroupKindLabel('integration', 'zh'), '可对接/咨询配置')
  assert.equal(schoolGroupKindLabel('device', 'en'), 'Device')
  const group = schoolSolutionGroups[0]
  const zhHref = schoolGroupInquiryHref(group, 'zh')
  assert.ok(zhHref.startsWith('/contact?'))
  assert.ok(zhHref.includes('intent=solution'))
  assert.ok(zhHref.includes('group=platform'))
  assert.ok(schoolGroupInquiryHref(group, 'en').startsWith('/en/contact?'))
  assert.equal(schoolGroupText(group, 'en').name, group.en.name)
})
