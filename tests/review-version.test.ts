import assert from 'node:assert/strict'
import test from 'node:test'
import { reviewFingerprint } from '../src/lib/review-version'
import { versionChanges } from '../src/lib/version-diff'
import { localizeProduct, localizeCase, localizeArticle, localizeSolution } from '../src/lib/content-i18n'
import { checkHighlightLink } from '../src/cms/review-guard'
import type { PayloadRequest } from 'payload'

const sample = {
  title: '验收稿', image: 11, slug: 'verification-product', evidence: '规格书第 3 页',
  sections: [{ id: 'a', text: '第一段' }, { id: 'b', text: '第二段' }],
  englishBody: '## Applications\nFirst paragraph.\n\nSecond paragraph.',
  englishTitle: 'Example', englishDescription: 'An example',
}

test('审批摘要忽略记录时间、行号及关系展开层级，关注真实内容与顺序', () => {
  const digest = (data: Record<string, unknown>) => reviewFingerprint('products', data)
  const key = digest(sample)
  assert.equal(digest({ ...sample, updatedAt: new Date(), reviewStatus: 'pending', image: { id: 11 },
    publishAt: '2031-01-01', sections: sample.sections.map(row => ({ text: row.text })) }), key)
  for (const edit of [{ image: 2 }, { title: '修订' }, { evidence: '' }, { englishBody: 'Rewritten' }, { sections: [...sample.sections].reverse() }]) {
    assert.notEqual(digest({ ...sample, ...edit }), key)
  }
  assert.notEqual(reviewFingerprint('cases', sample), key)
})

test('同数量段落调序、英文编辑和封面替换均有差异', () => {
  const fields = versionChanges(sample, { ...sample, sections: [...sample.sections].reverse(), englishTitle: 'Changed', image: 12 })
  assert.deepEqual(fields.map(field => field.field), ['englishTitle', 'sections.order', 'image'])
  assert.equal(fields[1].kind, 'order')
  assert.equal(fields[2].kind, 'image')
})

test('四类英文内容使用人工译文并保持中文与现有翻译回退规则', () => {
  for (const localize of [localizeProduct, localizeSolution, localizeArticle, localizeCase]) {
    assert.equal(localize(sample, 'zh').title, '验收稿')
    const translated = localize(sample, 'en')
    assert.equal(translated.title, 'Example')
    assert.deepEqual(translated.sections, [{ heading: 'Applications', text: 'First paragraph.' }, { text: 'Second paragraph.' }])
    assert.equal(localize({ ...sample, englishTitle: ' ' }, 'en').title, '验收稿')
  }
})

test('首页轮播检查中英文路径和校园锚点，站外地址与未发布关系会被拦下', async () => {
  const req = { payload: { count: async () => ({ totalDocs: 0 }) } } as unknown as PayloadRequest
  for (const url of ['/en/support/school-kitchen#testing', '/solutions/school-food-safety#school-day-ledger', '/contact?mode=demo#inquiry-form']) {
    await assert.doesNotReject(checkHighlightLink(url, req))
  }
  for (const url of ['//invalid.example', '/en/support/school-kitchen#missing', '/missing', '/products/unpublished']) {
    await assert.rejects(checkHighlightLink(url, req))
  }
})
