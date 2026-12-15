import test from 'node:test'
import assert from 'node:assert/strict'
import { schoolInstrument } from '../src/lib/school-instrument'
import type { Product } from '../src/payload-types'

const base = { _status: 'published', category: 'rapid-testing', applications: [{ text: '学校食堂' }] } as unknown as Product
test('recommend public school models even with no image', () => {
  assert.equal(schoolInstrument(base), true)
  assert.equal(schoolInstrument({ ...base, applications: [{ text: 'School cafeteria' }] }), true)
})
test('exclude retired, unrelated, unclassified or draft products', () => {
  for (const update of [{ availability: 'discontinued' }, { _status: 'draft' }, { applications: null },
    { category: 'other' }, { applications: [{ text: '农业' }] }]) {
    assert.equal(schoolInstrument({ ...base, ...update } as Product), false)
  }
})
