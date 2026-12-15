import assert from 'node:assert/strict'
import test from 'node:test'
import { schoolEquipment, schoolEquipmentCopy, schoolSampleOptions } from '../src/data/school-equipment'

test('school equipment data is the single source for the six devices', () => {
  assert.equal(schoolEquipment.length, 6)
  assert.equal(new Set(schoolEquipment.map(item => item.id)).size, 6)
  for (const item of schoolEquipment) {
    assert.ok(item.zh.length >= 3, item.id + ' zh')
    assert.ok(item.en.length >= 3, item.id + ' en')
    assert.ok(item.use.length >= 10, item.id + ' use')
    assert.ok(item.useEn.length >= 10, item.id + ' useEn')
    assert.ok(item.image === null || !item.image.includes('/'), item.id + ' image is a bare file name')
  }
  const morning = schoolEquipment.find(item => item.id === 'morning')
  assert.ok(morning)
  assert.equal(schoolEquipmentCopy(morning, 'zh').name, '智能晨检仪')
  assert.equal(schoolEquipmentCopy(morning, 'en').name, 'Staff check-in terminal')
})

test('sample retention options cover the three configurations once each', () => {
  assert.equal(schoolSampleOptions.length, 3)
  assert.equal(new Set(schoolSampleOptions.map(option => option.image)).size, 3)
  for (const option of schoolSampleOptions) {
    for (const locale of ['zh', 'en'] as const) {
      assert.ok(option.title[locale].length > 2, option.image + ' title ' + locale)
      assert.ok(option.fit[locale].length > 4, option.image + ' fit ' + locale)
      assert.ok(option.body[locale].length > 20, option.image + ' body ' + locale)
    }
  }
})
