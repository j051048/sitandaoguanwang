import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { validateContent, type ContentValidationInput } from '../scripts/content-validation'

function fixture(): ContentValidationInput {
  return {
    publicDirectory: path.join(os.tmpdir(), 'unused-content-root'),
    categories: ['rapid-testing'],
    collections: [
      { name: 'products', route: 'products', documents: [{ slug: 'sample', title: '设备', description: '具备12通道', category: 'rapid-testing', evidence: '公司原始资料', sourceUrl: 'https://example.com/source', parameters: [{ label: '通道', value: '12通道' }], solutions: ['food'] }], titles: { sample: 'Device' }, translations: { sample: { description: '12 channels', parameters: [{ label: 'Channels', value: '12' }] } } },
      { name: 'solutions', route: 'solutions', documents: [{ slug: 'food', title: '食安', description: '食品检测' }], titles: { food: 'Food' }, translations: { food: { description: 'Food testing' } } },
    ],
    parameterEvidence: [{ slug: 'sample', sourceUrl: 'https://example.com/source', sourceFile: 'src/data/products.json', rows: [{ label: '通道', value: '12通道', englishLabel: 'Channels', englishValue: '12', sourceField: 'description', quote: '12通道' }] }],
  }
}

test('valid content accepts language-prefixed links and translated section splitting', () => {
  const input = fixture()
  input.extraContent = { href: '/en/products/sample?from=search', link: '/solutions/food' }
  input.collections[0].translations.sample.sections = [{ heading: 'Overview', text: 'Overview' }, { heading: 'Details', text: 'Details' }]
  assert.deepEqual(validateContent(input).errors, [])
})

test('duplicate slugs, missing relationships and broken translation coverage fail validation', () => {
  const input = fixture()
  const product = { ...input.collections[0].documents[0], solutions: ['removed'] }
  input.collections = [{ ...input.collections[0], documents: [product, product], translations: {} }, input.collections[1]]
  const codes = new Set(validateContent(input).errors.map(error => error.code))
  assert.ok(codes.has('duplicate-slug'))
  assert.ok(codes.has('solution-reference'))
  assert.ok(codes.has('missing-translation'))
})

test('missing images, encoded traversal and links to removed content are rejected', () => {
  const publicDirectory = mkdtempSync(path.join(os.tmpdir(), 'content-validation-'))
  try {
    mkdirSync(path.join(publicDirectory, 'images'))
    writeFileSync(path.join(publicDirectory, 'images', 'present.webp'), 'fixture')
    const input = fixture()
    input.publicDirectory = publicDirectory
    input.extraContent = { present: '/images/present.webp', missing: '/images/missing.webp', traversal: '/images/%2e%2e/%2e%2e/private.webp', href: '/en/products/removed' }
    const result = validateContent(input)
    assert.equal(result.checkedImages, 3)
    assert.deepEqual(new Set(result.errors.map(error => error.code)), new Set(['missing-image', 'image-path', 'internal-link']))
  } finally { rmSync(publicDirectory, { recursive: true, force: true }) }
})

test('parameter evidence detects changed source claims and independently changed translations', () => {
  const input = fixture()
  input.collections = [{ ...input.collections[0], documents: [{ ...input.collections[0].documents[0], description: '通道数待确认' }], translations: { sample: { description: '12 channels', parameters: [{ label: 'Channels', value: '24' }] } } }, input.collections[1]]
  const codes = new Set(validateContent(input).errors.map(error => error.code))
  assert.ok(codes.has('evidence-quote'))
  assert.ok(codes.has('evidence-translation'))
})
