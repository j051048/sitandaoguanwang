import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  conditions,
  tasks,
  type Selection,
} from '../src/lib/school-selector/input'
import { brief, evaluate, publicSnapshot } from '../src/lib/school-selector/rules'
import { attachmentSchema, selectionSchema } from '../src/lib/school-selector/schema'
import { reviewAttachment, selectorDigest } from '../src/lib/school-selector/submission'
import type {
  InputInterpreter,
  ExplanationWriter,
  EvidenceLookup,
  SalesDraftWriter,
} from '../src/lib/school-selector/extensions'
import { inquirySchema } from '../src/lib/inquiry-validation'
import type { Product } from '../src/payload-types'

const sample: Selection = {
  role: 'school',
  stage: 'upgrade',
  scale: 'single',
  goals: ['sample'],
  answers: { cold: 'yes', label: 'no' },
}
const p = {
  slug: 'test-a',
  model: 'A',
  updatedAt: 'today',
  _status: 'published',
  category: 'rapid-testing',
  applications: [{ text: '学校食堂' }],
} as unknown as Product
const snapshot = publicSnapshot([p])
const states = ['yes', 'no', 'unknown'] as const
test('selector: all nine retention pairs, no forced purchase on unknowns', () => {
  const expected = ['R01', 'R02', 'R05', 'R03', 'R04', 'R05', 'R05', 'R05', 'R05']
  for (const cold of states)
    for (const label of states) {
      const result = evaluate({ ...sample, answers: { cold, label } }, snapshot)
      assert.equal(result.rows[0].id, expected.shift())
      assert.deepEqual(result.models, [])
    }
})
test('selector: exhaustive single-goal decisions and conservative scope', () => {
  let count = 0
  for (const role of ['school', 'authority', 'caterer'] as const)
    for (const stage of ['upgrade', 'new', 'explore'] as const)
      for (const scale of ['single', 'unknown', 'multi'] as const)
        for (const same of scale === 'multi' ? states : [undefined])
          for (const task of tasks)
            for (const state of states)
              for (const second of task === 'sample' ? states : [state]) {
                const answers = Object.fromEntries(
                  conditions([task]).map((key, i) => [key, i ? second : state]),
                )
                const s = selectionSchema.parse({ role, stage, scale, same, goals: [task], answers })
                const result = evaluate(s, snapshot),
                  id = result.rows[0].id
                const limit =
                  role === 'authority' ||
                  stage === 'explore' ||
                  task === 'district' ||
                  (scale === 'multi' && same !== 'yes')
                if (task === 'sample') {
                  if (limit) assert.equal(id, 'R05')
                } else
                  assert.equal(
                    id,
                    task + '-' + (state === 'yes' ? 'reuse' : limit || state === 'unknown' ? 'check' : 'gap'),
                  )
                assert.equal(result.models.length, id === 'test-gap' ? 1 : 0)
                assert.doesNotMatch(brief(s, result, 1), /undefined/)
                if (role === 'caterer') assert.match(brief(s, result, 0), /交接/)
                count++
              }
  assert.equal(count, 1350)
})
test('selector: strict answers and no stale goals', () => {
  for (const patch of [
    { goals: [] },
    { goals: ['sample', 'sample'] },
    { goals: ['menu'] },
    { goals: ['sample', 'staff', 'camera', 'menu'] },
    { answers: { cold: 'yes' } },
    { same: 'yes' },
    { scale: 'multi' },
    { answers: { ...sample.answers, camera: 'no' } },
    { recommend: 'bad' },
  ])
    assert.equal(selectionSchema.safeParse({ ...sample, ...patch }).success, false)
  assert.equal(
    attachmentSchema.safeParse({ input: sample, revision: 'xx', source: 'school', price: 42 }).success,
    false,
  )
})
test('selector: mixed priorities, exact public candidates and stable withdrawal checks', () => {
  const s = selectionSchema.parse({
    ...sample,
    goals: ['sample', 'test', 'menu'],
    answers: { ...sample.answers, test: 'no', menu: 'unknown' },
  })
  const r = evaluate(s, snapshot)
  assert.deepEqual(
    r.rows.map((row) => row.id),
    ['R02', 'test-gap', 'menu-check'],
  )
  const extra = { ...p, slug: 'test-b', model: 'B' }
  assert.deepEqual(publicSnapshot([extra, p, p]), publicSnapshot([p, extra]))
  for (const patch of [
    { _status: 'draft' },
    { availability: 'discontinued' },
    { applications: [] },
    { model: '' },
    { slug: 'bad/slug' },
  ])
    assert.deepEqual(publicSnapshot([{ ...p, ...patch } as Product]).models, [])
  assert.deepEqual(publicSnapshot([p], true).models, [])
  const a = attachmentSchema.parse({ input: s, source: 'guide', revision: r.revision })
  const accepted = reviewAttachment(a, snapshot)!
  assert.match(accepted.selectorBrief, /留样仪/)
  assert.equal(reviewAttachment(a, publicSnapshot([])), null)
  assert.equal(accepted.selectorDigest, selectorDigest(a))
  assert.notEqual(selectorDigest({ ...a, input: sample }), selectorDigest(a))
  assert.notEqual(selectorDigest({ ...a, source: 'school' }), selectorDigest(a))
  assert.equal(
    evaluate({ ...s, goals: ['district', 'test'], answers: { district: 'yes', test: 'no' } }, snapshot).models
      .length,
    0,
  )
})
test('selector: future contracts remain optional and review-only', async () => {
  const interfaces: [InputInterpreter, ExplanationWriter, EvidenceLookup, SalesDraftWriter] = [
    { propose: async () => ({ fields: {}, confirmed: false }) },
    { explain: async () => ({ draftText: '', status: 'review' }) },
    { find: async () => [] },
    { draft: async (_, references) => ({ text: '', references, status: 'review-only' }) },
  ]
  assert.equal((await interfaces[0].propose('')).confirmed, false)
  assert.equal(
    (await interfaces[3].draft({ reviewed: true, ruleIds: [], reasons: [] }, [])).status,
    'review-only',
  )
})

test('selector: quote and demo collect all errors without accepting unchecked consent', () => {
  for (const mode of ['quote', 'demo']) {
    const data = {
      mode,
      requestId: 'f1dd2a41-b7c3-40fa-9d7c-dfdf64f128e0',
      subject: 'test',
      contact: '',
      consent: false,
    }
    const invalid = inquirySchema.safeParse(data)
    assert.equal(invalid.success, false)
    const keys = invalid.error!.issues.map((issue) => issue.path[0])
    for (const k of ['name', 'contact', 'consent']) assert.ok(keys.includes(k))
    const ready = { ...data, name: 'Test', contact: 'test@verification.invalid' }
    assert.equal(inquirySchema.safeParse(ready).success, false)
    assert.equal(inquirySchema.safeParse({ ...ready, consent: true }).success, true)
  }
})
test('selector: mixed goals keep their priority, contextual limits and explicit exclusions', () => {
  const cases: Selection[] = [
    {
      ...sample,
      role: 'authority',
      scale: 'multi',
      same: 'unknown',
      goals: ['district', 'camera', 'sample'],
      answers: { district: 'yes', camera: 'unknown', cold: 'no', label: 'no' },
    },
    {
      ...sample,
      role: 'caterer',
      scale: 'multi',
      same: 'no',
      goals: ['stock', 'test'],
      answers: { stock: 'yes', test: 'no' },
    },
    { ...sample, goals: ['menu'], answers: { menu: 'no' } },
  ]
  const results = cases.map((s) => evaluate(s, snapshot))
  assert.deepEqual(
    results.map((r) => r.rows.map((row) => row.id)),
    [['district-reuse', 'camera-check', 'R05'], ['stock-reuse', 'test-check'], ['menu-gap']],
  )
  assert.match(results[0].context[0][0], /授权.*试点/)
  assert.match(results[1].context[0][0], /供餐点.*接收点.*批次.*交接/)
  assert.doesNotMatch(brief(cases[2], results[2], 0), /留样|快检|冷藏|称重/)
  assert.ok(results.every((r) => r.models.length === 0))
})
