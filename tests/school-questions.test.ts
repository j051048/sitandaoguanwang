import assert from 'node:assert/strict'
import test from 'node:test'
import { schoolQuestions } from '../src/data/school-questions'

test('ten school questions, unique ids and bilingual copy', () => {
  assert.equal(schoolQuestions.length, 10)
  const ids = new Set(schoolQuestions.map(question => question.id))
  assert.equal(ids.size, 10)
  for (const question of schoolQuestions) {
    for (const value of [question.q.zh, question.q.en, question.answer.zh, question.answer.en, question.boundary.zh, question.boundary.en]) {
      assert.ok(value.trim().length > 0)
    }
    assert.match(question.href, /^\/(solutions|support|products|contact)/)
  }
})

test('question answers avoid overclaiming automation', () => {
  const text = schoolQuestions.map(question => question.answer.zh + question.boundary.zh).join('')
  assert.ok(text.includes('不承诺') || text.includes('以现场') || text.includes('以产品资料'))
  assert.ok(!text.includes('自动上报监管平台'))
})
