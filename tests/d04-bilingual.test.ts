import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mergeParameterTranslations, parameterTranslationCoverage, type ParameterRowLike } from '../src/lib/english-merge'
import { localizeParameters } from '../src/lib/parameter-i18n'
import { missingTranslationNote, seoOf } from '../src/lib/seo-fields'

test('D04：按行 id 合并英文译文，空提交不会抹掉已有翻译', () => {
  const previous = [
    { id: 1, label: '量程', value: '0-10 mg/kg', labelEn: 'Range', valueEn: '0-10 mg/kg' },
    { id: 2, label: '精度', value: '±5%', labelEn: 'Accuracy', valueEn: '±5%' },
  ]
  const merged = mergeParameterTranslations([
    { id: 1, label: '量程', value: '0-12 mg/kg', labelEn: '', valueEn: '  ' },
    { id: 3, label: '重量', value: '2.4 kg' },
  ], previous)
  assert.ok(merged)
  assert.equal(merged?.[0].labelEn, 'Range')
  assert.equal(merged?.[0].valueEn, '0-10 mg/kg')
  assert.equal(merged?.[0].value, '0-12 mg/kg')
  assert.equal(merged?.[1].label, '重量')
  assert.equal(merged?.[1].labelEn, undefined)
})

test('D04：显式填入新译文时覆盖旧译文，且不修改入参数组', () => {
  const incoming: ParameterRowLike[] = [{ id: 9, label: '接口', value: 'USB', labelEn: 'Interface' }]
  const previous = [{ id: 9, label: '接口', value: 'USB', labelEn: 'Port', valueEn: 'USB 2.0' }]
  const merged = mergeParameterTranslations(incoming, previous)
  assert.equal(merged?.[0].labelEn, 'Interface')
  assert.equal(merged?.[0].valueEn, 'USB 2.0')
  assert.equal(incoming[0].valueEn, undefined)
})

test('D04：翻译覆盖率统计按“名称与数值都有英文”计为已译', () => {
  const coverage = parameterTranslationCoverage([
    { label: '量程', value: '0-10', labelEn: 'Range', valueEn: '0-10' },
    { label: '精度', value: '±5%', labelEn: 'Accuracy', valueEn: '' },
    { label: '重量', value: '2.4 kg' },
  ])
  assert.deepEqual(coverage, { total: 3, translated: 1, missing: 2, percent: 33 })
  assert.deepEqual(parameterTranslationCoverage([]), { total: 0, translated: 0, missing: 0, percent: 100 })
})

test('D04：参数按语言取值，缺译回退中文并计数', () => {
  const rows = [
    { label: '量程', value: '0-10 mg/kg', labelEn: 'Range', valueEn: '0-10 mg/kg' },
    { label: '精度', value: '±5%' },
  ]
  const zh = localizeParameters(rows, 'zh')
  assert.deepEqual(zh.rows, [
    { label: '量程', value: '0-10 mg/kg', translated: true },
    { label: '精度', value: '±5%', translated: true },
  ])
  assert.equal(zh.missing, 0)
  const en = localizeParameters(rows, 'en')
  assert.deepEqual(en.rows, [
    { label: 'Range', value: '0-10 mg/kg', translated: true },
    { label: '精度', value: '±5%', translated: false },
  ])
  assert.equal(en.missing, 1)
})

test('D04：后台没有逐行译文时，沿用整页英文替换稿的同一位置', () => {
  const rows = [{ label: '量程', value: '0-10 mg/kg' }, { label: '精度', value: '±5%' }]
  const fallback = [{ label: 'Range', value: '0-10 mg/kg' }, { label: 'Accuracy', value: '±5%' }]
  const en = localizeParameters(rows, 'en', fallback)
  assert.deepEqual(en.rows.map(row => row.label), ['Range', 'Accuracy'])
  assert.equal(en.missing, 0)
  const mixed = localizeParameters(rows, 'en', fallback.slice(0, 1))
  assert.equal(mixed.rows[1].label, '精度')
  assert.equal(mixed.missing, 1)
})

test('D04：SEO 字段英文优先、空值回退中文、都不填时不返回空字符串', () => {
  assert.deepEqual(seoOf({ seoTitle: '中文标题', seoTitleEn: 'English title', seoDescription: '中文描述' }, 'en'), {
    title: 'English title',
    description: '中文描述',
  })
  assert.deepEqual(seoOf({ seoTitle: '   ', seoDescription: null }, 'zh'), {})
  assert.deepEqual(seoOf({ seoTitleEn: 'Only en' }, 'zh'), {})
  assert.deepEqual(seoOf(null, 'en'), {})
})

test('D04：缺译提示只出现在英文页且缺译数量大于零时', () => {
  assert.equal(missingTranslationNote('zh', 3), null)
  assert.equal(missingTranslationNote('en', 0), null)
  assert.equal(missingTranslationNote('en', 2), '2 项参数暂未提供英文，页面按中文原文显示。')
})

test('D04：改动关键译文后旧审批指纹失效', async () => {
  const { reviewFingerprint } = await import('../src/lib/review-version')
  const base = { id: 7, title: '参数校验稿', _status: 'draft', parameters: [{ id: 1, label: '量程', value: '0-10 mg/kg' }] }
  const translated = { ...base, parameters: [{ id: 1, label: '量程', value: '0-10 mg/kg', labelEn: 'Range', valueEn: '0-10 mg/kg' }] }
  const changed = { ...translated, parameters: [{ id: 1, label: '量程', value: '0-10 mg/kg', labelEn: 'Measuring range', valueEn: '0-10 mg/kg' }] }
  assert.notEqual(reviewFingerprint('products', base), reviewFingerprint('products', translated))
  assert.notEqual(reviewFingerprint('products', translated), reviewFingerprint('products', changed))
  assert.equal(reviewFingerprint('products', translated), reviewFingerprint('products', { ...translated }))
})
