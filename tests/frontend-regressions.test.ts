import assert from 'node:assert/strict'
import test from 'node:test'
import { bilingualSearchText, hasChineseCopy, matchesSearch } from '../src/lib/bilingual-search'
import { comparisonParameterRows, comparisonSelection, rowHasDifference, type ComparisonProduct } from '../src/lib/comparison'
import { localizeProduct } from '../src/lib/content-i18n'
import { localeSwitchHref } from '../src/lib/i18n'

test('bilingual search indexes original and English copy with Chinese aliases', () => {
  const product = {
    slug: 'sample',
    title: '食品安全分析仪',
    description: '用于现场检测。',
    englishTitle: 'Food safety analyzer',
    englishDescription: 'Water quality and food testing.',
  }
  const text = bilingualSearchText(product, localizeProduct(product, 'en'))
  for (const term of ['food', 'water', '食品', '水质', 'Food safety analyzer']) assert.ok(matchesSearch(text, term), `No result for ${term}`)
  assert.ok(!matchesSearch(text, 'nonexistent-product-999'))
})

test('language switching preserves repeated products, business context and fragment without forwarding unrelated query keys', () => {
  const result = new URL(localeSwitchHref('/compare', 'product=efd-f&product=efd-f1560&token=private', '#parameters', 'en'), 'https://example.test')
  assert.equal(result.pathname, '/en/compare')
  assert.deepEqual(result.searchParams.getAll('product'), ['efd-f', 'efd-f1560'])
  assert.equal(result.hash, '#parameters')
  assert.equal(result.searchParams.has('token'), false)
  const contact = new URL(localeSwitchHref('/en/contact', 'subject=%E9%A3%9F%E5%93%81&intent=product', '#inquiry-form', 'zh'), 'https://example.test')
  assert.equal(contact.pathname, '/contact')
  assert.equal(contact.searchParams.get('subject'), '食品')
  assert.equal(contact.searchParams.get('intent'), 'product')
})

test('comparison preserves order, ignores unknown products and restricts distinct selection to three', () => {
  const products = ['a', 'b', 'c', 'd'].map(slug => ({ slug }))
  assert.deepEqual(comparisonSelection(['unknown', 'c', 'a', 'c', 'd', 'b'], products), ['c', 'a', 'd'])
})

test('comparison aligns parameters, retains duplicate labels and makes missing data explicit', () => {
  const products = [
    { parameters: [{ label: 'Channels', value: '12' }, { label: 'Target', value: 'Food' }, { label: 'Target', value: 'Water' }] },
    { parameters: [{ label: 'Channels', value: '24' }, { label: 'Method', value: 'Published method' }] },
  ] as ComparisonProduct[]
  assert.deepEqual(comparisonParameterRows(products, 'Confirm'), [
    { label: 'Channels', values: ['12', '24'] },
    { label: 'Target', values: ['Food\nWater', 'Confirm'] },
    { label: 'Method', values: ['Confirm', 'Published method'] },
  ])
  assert.equal(rowHasDifference(['12', '24']), true)
  assert.equal(rowHasDifference(['Method  one', 'Method one']), false)
})

test('translation fallback notice depends on displayed content, not route language alone', () => {
  assert.equal(hasChineseCopy({ title: 'Food testing', description: 'Published parameters', imagePath: '/中文文件.webp' }), false)
  assert.equal(hasChineseCopy({ title: 'Food testing', sections: [{ text: '待翻译说明' }] }), true)
})
