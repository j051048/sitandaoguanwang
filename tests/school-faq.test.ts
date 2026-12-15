import { test } from 'node:test'
import assert from 'node:assert/strict'
import { dedupeQuestions } from '../src/lib/school-faq'
import { schoolQuestions } from '../src/data/school-questions'

test('D05：结构化问答去重并丢弃空答案', () => {
  const items = [
    { question: '装留样柜需要什么条件？', answer: '先确认位置与电源。' },
    { question: '  装留样柜需要什么条件？ ', answer: '重复问题只保留第一条。' },
    { question: '', answer: '没有问题文本' },
    { question: '有答案吗？', answer: '   ' },
    { question: '已有设备能接进来吗？', answer: '先提供品牌、型号与接口。' },
  ]
  assert.deepEqual(dedupeQuestions(items), [
    { question: '装留样柜需要什么条件？', answer: '先确认位置与电源。' },
    { question: '已有设备能接进来吗？', answer: '先提供品牌、型号与接口。' },
  ])
  assert.deepEqual(dedupeQuestions([]), [])
})

test('D05：校园十问结构与公开字段完整，来源都是站内路径', () => {
  assert.equal(schoolQuestions.length, 10)
  assert.equal(new Set(schoolQuestions.map(item => item.id)).size, 10)
  for (const item of schoolQuestions) {
    assert.match(item.updated, /^\d{4}-\d{2}-\d{2}$/)
    assert.ok(item.q.zh.length > 4 && item.q.en.length > 4)
    assert.ok(item.answer.zh.length > 10 && item.answer.en.length > 10)
    assert.ok(item.boundary.zh.length > 6 && item.boundary.en.length > 6)
    assert.match(item.href, /^\/(?!\/)/)
    assert.ok(!/^https?:/.test(item.href))
  }
  const deduped = dedupeQuestions(schoolQuestions.map(item => ({ question: item.q.zh, answer: item.answer.zh })))
  assert.equal(deduped.length, 10)
})

test('D05：可见问答与结构化数据用同一份内容（边界并入答案）', () => {
  const entries = schoolQuestions.map(item => ({ question: item.q.zh, answer: item.answer.zh + ' 边界：' + item.boundary.zh }))
  for (const entry of dedupeQuestions(entries)) {
    assert.ok(entry.answer.includes('边界：'))
    assert.ok(entry.question.endsWith('？'))
  }
})
