import assert from 'node:assert/strict'
import test from 'node:test'
import products from '../src/data/products.json'
import { bilingualSearchText, hasChineseCopy, matchesSearch } from '../src/lib/bilingual-search'
import { comparisonParameterRows, comparisonSelection, rowHasDifference, type ComparisonProduct } from '../src/lib/comparison'
import { localizeProduct } from '../src/lib/content-i18n'
import { localeSwitchHref } from '../src/lib/i18n'
import { mergeBuiltinSchoolProducts, sanitizePublicProduct } from '../src/lib/public-product-guard'
import { matchesProductCategory } from '../src/lib/school-instrument'

test('English popular topics, Chinese aliases and model numbers find published products', () => {
  const entries = products.map(product => ({ product, text: bilingualSearchText(product, localizeProduct(product, 'en')) }))
  for (const term of ['food', 'agriculture', 'water', 'digital', '食品', '农业', '水质', '数字', 'EFD-F1560']) {
    assert.ok(entries.some(entry => matchesSearch(entry.text, term)), `No result for ${term}`)
  }
  const instrument = entries.find(entry => entry.product.slug === 'efd-f1560')!
  assert.ok(matchesSearch(instrument.text, 'food EFD-F1560'))
  assert.ok(!matchesSearch(instrument.text, 'nonexistent-product-999'))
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

test('sanitizePublicProduct upgrades legacy tender parameters while preserving custom qualitative edits', () => {
  const legacy = sanitizePublicProduct({
    id: 99,
    slug: 'efd-f-pro',
    title: 'FD-F-Pro痕量物质取证一体机',
    imagePath: '/images/custom-upload.webp',
    description: '旧简介',
    parameters: [{ label: '探测器', value: 'TCD1208 线阵 CCD，2048 有效像素' }, { label: '温控', value: '±0.1℃' }],
    sections: [{ heading: '主要技术参数', text: '波长 640nm' }],
  })
  assert.equal(legacy.id, 99)
  assert.equal(legacy.imagePath, '/images/custom-upload.webp')
  assert.equal(legacy.parameters?.some(p => /TCD1208|0\.1℃/.test(p.value)), false)
  assert.equal(legacy.sections?.some(s => s.heading === '主要技术参数'), false)

  const customEdited = sanitizePublicProduct({
    id: 100,
    slug: 'efd-f-pro',
    description: '内勤更新的公开选型说明',
    parameters: [{ label: '核心配置', value: '多模块集成现场快检与电子取证闭环' }],
    sections: [{ heading: '业务价值', text: '适配基层多场景移动勘验' }],
  })
  assert.equal(customEdited.description, '内勤更新的公开选型说明')
  assert.deepEqual(customEdited.parameters, [{ label: '核心配置', value: '多模块集成现场快检与电子取证闭环' }])
})

test('school food-safety category aggregates campus terminals, platform and canteen rapid testers, while empty DB stays empty', () => {
  assert.deepEqual(mergeBuiltinSchoolProducts([]), [])
  const legacyOnly = products
    .filter(p => !p.slug.startsWith('school-'))
    .map((p, i) => ({ ...p, id: i + 1, applications: (p.applications || []).map(text => ({ text })), _status: 'published' as const }))
  const merged = mergeBuiltinSchoolProducts(legacyOnly as never[])
  assert.equal(merged.length, products.length)
  const schoolSuite = merged.filter(p => matchesProductCategory(p, 'smart-terminals'))
  assert.ok(schoolSuite.some(p => p.slug === 'school-morning-check'))
  assert.ok(schoolSuite.some(p => p.slug === 'school-sample-workstation'))
  assert.ok(schoolSuite.some(p => p.slug === 'school-food-safety-platform'))
  assert.ok(schoolSuite.some(p => p.slug === 'efd-f1560'))
})
