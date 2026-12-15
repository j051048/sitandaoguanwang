import { test } from 'node:test'
import assert from 'node:assert/strict'
import { groupForTask, schoolSolutionGroups } from '../src/data/school-solution-groups'
import { tasks } from '../src/lib/school-selector/input'
import { matchesSchoolGroup } from '../src/lib/school-instrument'
import { compareCounts } from '../src/lib/backup-manifest'
import { clearTranslation, mergeParameterTranslations, translationValue } from '../src/lib/english-merge'
import { localizeProduct } from '../src/lib/content-i18n'
import { reviewFingerprint } from '../src/lib/review-version'
import { versionChanges } from '../src/lib/version-diff'
import products from '../src/data/products.json'
import sources from '../src/data/content-en/parameter-source.json'
import type { Product } from '../src/payload-types'

test('a missing table is not equivalent to a restored empty table', () => {
  assert.equal(compareCounts({ leads: 0 }, {}).leads.ok, false)
})

test('all selector goals share the catalog groups and withdrawn products stay out', () => {
  assert.deepEqual(new Set(tasks.map(task => groupForTask(task).key)), new Set(schoolSolutionGroups.map(g => g.key)))
  const catalog = products.map(p => ({ ...p, applications: p.applications?.map(text => ({ text })), _status: 'published' } as unknown as Product))
  for (const group of schoolSolutionGroups) {
    const linked = catalog.filter(p => matchesSchoolGroup(p, group))
    assert.deepEqual(new Set(linked.map(p => p.slug)), new Set(group.productSlugs))
    for (const p of linked) {
      assert.equal(matchesSchoolGroup({ ...p, deletedAt: '2026-01-01' }, group), false)
      assert.equal(matchesSchoolGroup({ ...p, _status: 'draft' }, group), false)
      assert.equal(matchesSchoolGroup({ ...p, availability: 'discontinued' }, group), false)
      assert.equal(matchesSchoolGroup(p, group), true)
    }
  }
})

test('legacy parameters follow the original content after a reorder, never overwrite new CMS values', () => {
  const slug = 'efd-f-pro'
  const [first, second] = sources[slug].map(([label, value]) => ({ label, value }))
  const result = localizeProduct({ slug, parameters: [second, { ...first, labelEn: 'Edited', valueEn: 'Approved' }] }, 'en')
  assert.equal(result.parameters[0].label, 'Test scope')
  assert.deepEqual(result.parameters[1], { label: 'Edited', value: 'Approved' })
  const edited = localizeProduct({ slug, parameters: [{ ...first, value: '内容已变更' }] }, 'en')
  assert.equal(edited.parameters[0].value, '内容已变更')
})

test('intentional translation removal, blank preservation and approval invalidation', () => {
  assert.equal(translationValue(' ', 'Keep'), 'Keep')
  assert.equal(translationValue(clearTranslation, 'Remove'), null)
  const prev = [{ id: 'a', labelEn: 'Keep', valueEn: 'Erase' }]
  assert.deepEqual(mergeParameterTranslations([{ id: 'a', labelEn: '', valueEn: clearTranslation }], prev), [{ id: 'a', labelEn: 'Keep', valueEn: null }])
  for (const field of ['coverAlt', 'coverAltEn', 'seoDescriptionEn', 'seoTitleEn']) {
    const change = { [field]: 'Edited' }
    assert.notEqual(reviewFingerprint('articles', {}), reviewFingerprint('articles', change))
    assert.equal(versionChanges({}, change)[0]?.field, field)
  }
})
