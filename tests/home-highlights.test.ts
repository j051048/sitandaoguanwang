import test from 'node:test'
import assert from 'node:assert/strict'
import { highlightsConfigured } from '../src/lib/catalog-policy'

test('unused carousel and first drafts retain defaults until publication', () => {
  assert.equal(highlightsConfigured(0, 0), false)
  assert.equal(highlightsConfigured(1, 0), true)
})
test('complete withdrawal after publishing never restores the default slides', () => {
  assert.equal(highlightsConfigured(0, 1), true)
})
