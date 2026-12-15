import assert from 'node:assert/strict'
import test from 'node:test'
import { industrySlugs } from '../src/lib/constants'
import { listedSolutions } from '../src/lib/solution-presentation'

test('solution listing keeps the six industries first and includes additional CMS solutions in their order', () => {
  const extra = { slug: 'photocatalytic-deodorization', title: '光催化除臭' }
  const newest = { slug: 'newly-published-solution', title: '新增方案' }
  const industries = industrySlugs.map(slug => ({ slug, title: slug }))
  const docs = [extra, ...[...industries].reverse(), newest]
  const before = [...docs]
  assert.deepEqual(listedSolutions(docs), [...industries, extra, newest])
  assert.deepEqual(docs, before)
})

test('solution listing never recreates unpublished industries or hides a catalogue of only new solutions', () => {
  const docs = [{ slug: 'new-solution' }, { slug: 'another-solution' }]
  assert.deepEqual(listedSolutions(docs), docs)
  assert.deepEqual(listedSolutions([{ slug: 'food-safety' }]), [{ slug: 'food-safety' }])
  assert.deepEqual(listedSolutions([]), [])
})
