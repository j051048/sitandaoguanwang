import assert from 'node:assert/strict'
import { test } from 'node:test'
import { parameterSyncDecision, type ParameterSyncDocument } from '../scripts/product-parameter-sync'
import type { ParameterEvidence } from '../scripts/content-validation'

const source: ParameterSyncDocument = { slug: 'sample', description: '检测仪', sourceUrl: 'https://example.com/source', sections: [{ heading: '参数', text: '12通道' }], parameters: [{ label: '通道', value: '12通道' }] }
const evidence: ParameterEvidence = { slug: 'sample', sourceUrl: 'https://example.com/source', sourceFile: 'src/data/products.json', rows: [{ label: '通道', value: '12通道', englishLabel: 'Channels', englishValue: '12', sourceField: 'sections[0].text', quote: '12通道' }] }
const current: ParameterSyncDocument = { ...source, parameters: [], _status: 'published', evidence: '产品规格书' }

test('backfill admits only empty parameters supported by unchanged source', () => {
  assert.deepEqual(parameterSyncDecision(current, source, evidence), { eligible: true, parameters: source.parameters })
  assert.deepEqual(parameterSyncDecision({ ...current, _status: 'draft' }, source, evidence), { eligible: true, parameters: source.parameters })
  assert.equal(parameterSyncDecision({ ...current, parameters: [{ label: '运营参数', value: '另行确认' }] }, source, evidence).eligible, false)
  assert.equal(parameterSyncDecision({ ...current, description: '运营修改' }, source, evidence).eligible, false)
  assert.equal(parameterSyncDecision({ ...current, sections: [{ heading: '参数', text: '24通道' }] }, source, evidence).eligible, false)
  assert.equal(parameterSyncDecision({ ...current, sourceUrl: 'https://example.com/new' }, source, evidence).eligible, false)
  assert.equal(parameterSyncDecision({ ...current, _status: null }, source, evidence).eligible, false)
})

test('backfill rejects changed local evidence and products outside the reviewed extraction', () => {
  assert.equal(parameterSyncDecision(current, undefined, evidence).eligible, false)
  assert.equal(parameterSyncDecision(current, source, undefined).eligible, false)
  assert.equal(parameterSyncDecision(current, { ...source, parameters: [{ label: '通道', value: '24通道' }] }, evidence).eligible, false)
  assert.equal(parameterSyncDecision(current, source, { ...evidence, rows: [{ ...evidence.rows[0], quote: '24通道' }] }).eligible, false)
})
