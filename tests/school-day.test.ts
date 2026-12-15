import assert from 'node:assert/strict'
import test from 'node:test'
import { schoolDayRoles, schoolDaySteps } from '../src/data/school-day'

const locales = ['zh', 'en'] as const

test('school day has eight ordered steps with unique ids', () => {
  assert.equal(schoolDaySteps.length, 8)
  const ids = new Set(schoolDaySteps.map(step => step.id))
  assert.equal(ids.size, schoolDaySteps.length)
  const times = schoolDaySteps.map(step => step.time)
  assert.deepEqual(times, [...times].sort())
})

test('school day roles match the three audiences', () => {
  assert.deepEqual(schoolDayRoles.map(role => role.id), ['school', 'regulator', 'parent'])
  for (const role of schoolDayRoles) {
    for (const locale of locales) assert.ok(role.label[locale].length > 0)
  }
})

test('every step has task, three role notes and a record, in both languages', () => {
  for (const step of schoolDaySteps) {
    for (const locale of locales) {
      assert.ok(step.title[locale].length > 0, step.id + ' title ' + locale)
      assert.ok(step.task[locale].length > 8, step.id + ' task ' + locale)
      assert.ok(step.school[locale].length > 8, step.id + ' school ' + locale)
      assert.ok(step.regulator[locale].length > 8, step.id + ' regulator ' + locale)
      assert.ok(step.parent[locale].length > 8, step.id + ' parent ' + locale)
      assert.ok(step.output[locale].length > 0, step.id + ' output ' + locale)
    }
    if (step.href) assert.ok(step.href.startsWith('/support/school-kitchen#'), step.id + ' href')
  }
})

test('the timeline keeps the no-automatic-reporting boundary in copy', () => {
  for (const step of schoolDaySteps) {
    assert.ok(!/自动上报/.test(step.regulator.zh), step.id)
    assert.ok(!/自动上报/.test(step.parent.zh), step.id)
  }
})
