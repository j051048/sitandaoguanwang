import assert from 'node:assert/strict'
import { test } from 'node:test'
import { changeImageIds, versionChanges } from '../src/lib/version-diff'

test('lists changed text fields and ignores ids/timestamps', () => {
  const changes = versionChanges(
    { id: 1, title: '旧标题', slug: 'old', model: 'M-1', updatedAt: '2026-01-01', parameters: [{}, {}] },
    { id: 1, title: '新标题', slug: 'old', model: 'M-2', updatedAt: '2026-02-01', parameters: [{}, {}, {}] },
  )
  const fields = changes.map(change => change.field)
  assert.deepEqual(fields, ['title', 'model', 'parameters'])
  const parameters = changes.find(change => change.field === 'parameters')
  assert.equal(parameters?.before, '2 项')
  assert.equal(parameters?.after, '3 项')
})

test('an identical draft produces no changes', () => {
  assert.deepEqual(versionChanges({ title: 'A', slug: 'a' }, { title: 'A', slug: 'a' }), [])
})

test('empty values are labelled clearly', () => {
  const changes = versionChanges({ title: 'A' }, { title: 'A', model: undefined, description: '' })
  assert.deepEqual(changes, [])
  const cover = versionChanges({}, { imagePath: '/spaq/media/a.webp' })
  assert.equal(cover[0].field, 'image')
  assert.equal(cover[0].before, '（空）')
  assert.equal(cover[0].kind, 'text')
})

test('published status is shown as a change', () => {
  const changes = versionChanges({ _status: 'published' }, { _status: 'draft' })
  assert.deepEqual(changes, [{ field: '_status', label: '状态', before: 'published', after: 'draft' }])
})

test('an equal-length array reorder is reported as an order change, not as rewritten content', () => {
  const before = { sections: [{ id: 11, heading: '现场痛点', text: '甲' }, { id: 12, heading: '实施方式', text: '乙' }] }
  const after = { sections: [{ id: 12, heading: '实施方式', text: '乙' }, { id: 11, heading: '现场痛点', text: '甲' }] }
  const changes = versionChanges(before, after)
  assert.equal(changes.length, 1)
  assert.equal(changes[0].field, 'sections.order')
  assert.equal(changes[0].kind, 'order')
  assert.equal(changes[0].before, '现场痛点 → 实施方式')
  assert.equal(changes[0].after, '实施方式 → 现场痛点')
})

test('only English copy changed yields exactly that field', () => {
  const changes = versionChanges(
    { englishBody: 'First paragraph.\nSecond paragraph.' },
    { englishBody: 'First paragraph.\nSecond paragraph updated.' },
  )
  assert.deepEqual(changes.map(change => change.field), ['englishBody'])
})

test('SEO fields participate in the diff', () => {
  const changes = versionChanges({ seoTitle: '旧 SEO', seoDescription: '旧描述' }, { seoTitle: '新 SEO', seoDescription: '旧描述' })
  assert.deepEqual(changes, [{ field: 'seoTitle', label: 'SEO 标题', before: '旧 SEO', after: '新 SEO' }])
})

test('a replaced cover image keeps both media ids for thumbnails', () => {
  const changes = versionChanges({ image: 5 }, { image: 6 })
  assert.equal(changes.length, 1)
  assert.equal(changes[0].kind, 'image')
  assert.equal(changes[0].beforeImage, 5)
  assert.equal(changes[0].afterImage, 6)
  assert.deepEqual(changeImageIds(changes), [5, 6])
})

test('a replaced gallery photo is shown with its media ids', () => {
  const changes = versionChanges(
    { gallery: [{ id: 1, image: 7, caption: '现场' }] },
    { gallery: [{ id: 1, image: 9, caption: '现场' }] },
  )
  assert.equal(changes.length, 1)
  assert.equal(changes[0].field, 'gallery.1.image')
  assert.equal(changes[0].kind, 'image')
  assert.deepEqual([changes[0].beforeImage, changes[0].afterImage], [7, 9])
})

test('parameter edits follow the row id even when rows moved', () => {
  const before = { parameters: [{ id: 21, label: '通道', value: '8' }, { id: 22, label: '重量', value: '5 kg' }] }
  const after = { parameters: [{ id: 22, label: '重量', value: '4.5 kg' }, { id: 21, label: '通道', value: '8' }] }
  const changes = versionChanges(before, after)
  const value = changes.find(change => change.field === 'parameters.22.value')
  assert.equal(value?.before, '5 kg')
  assert.equal(value?.after, '4.5 kg')
  assert.ok(changes.some(change => change.field === 'parameters.order'))
  assert.equal(changes.filter(change => change.field.startsWith('parameters.21.')).length, 0)
})

test('added and removed rows are named, not just counted', () => {
  const changes = versionChanges(
    { sections: [{ id: 1, heading: '保留', text: '甲' }, { id: 2, heading: '删除', text: '乙' }] },
    { sections: [{ id: 1, heading: '保留', text: '甲' }, { id: 3, heading: '新增', text: '丙' }] },
  )
  const removed = changes.find(change => change.field === 'sections.2.removed')
  const added = changes.find(change => change.field === 'sections.3.added')
  assert.equal(removed?.before, '删除')
  assert.equal(added?.after, '新增')
})

test('relationship lists report additions and order changes without inventing text', () => {
  const changes = versionChanges({ products: [1, 2] }, { products: [2, 1] })
  const order = changes.find(change => change.field === 'products')
  assert.equal(order?.before, '#1 → #2')
  assert.equal(order?.after, '#2 → #1')
})

test('every row-list content type is compared', () => {
  const before = {
    features: [{ id: 1, text: '高精度' }],
    applications: [{ id: 1, text: '地表水' }],
    painPoints: [{ id: 1, text: '手工采样慢' }],
    benefits: [{ id: 1, text: '自动监测' }],
    steps: [{ id: 1, text: '布设站点' }],
  }
  const after = {
    features: [{ id: 1, text: '更高精度' }],
    applications: [{ id: 1, text: '饮用水' }],
    painPoints: [{ id: 1, text: '人工成本高' }],
    benefits: [{ id: 1, text: '实时预警' }],
    steps: [{ id: 1, text: '联网验收' }],
  }
  const changes = versionChanges(before, after)
  assert.deepEqual(changes.map(change => change.field), [
    'features.1.text',
    'applications.1.text',
    'painPoints.1.text',
    'benefits.1.text',
    'steps.1.text',
  ])
})

test('rows without ids compare by position and long text is clipped', () => {
  const longBefore = '甲'.repeat(30)
  const longAfter = '乙'.repeat(30)
  const changes = versionChanges(
    { sections: [{ text: longBefore }, { heading: '保留', text: '原文' }], features: [{ text: '旧亮点' }] },
    { sections: [{ text: longAfter }, { heading: '保留', text: '新原文' }], features: [{ text: '新亮点' }, { text: '新增亮点' }] },
  )
  const first = changes.find(change => change.field === 'sections.0')
  assert.equal(first?.before, `${'甲'.repeat(24)}…`)
  assert.equal(first?.after, `${'乙'.repeat(24)}…`)
  assert.ok(changes.some(change => change.field === 'sections.1.text'))
  assert.ok(changes.some(change => change.field === 'features'))
  assert.ok(changes.some(change => change.field === 'features.0'))
})

test('numbers, booleans, objects and nulls are formatted safely', () => {
  const changes = versionChanges(
    { title: 7, featured: false, description: { nested: true }, model: null, parameters: [{ id: 1, value: 8.5 }] },
    { title: '8', featured: true, description: '', model: undefined, parameters: [{ id: 1, value: 9.5 }] },
  )
  assert.equal(changes.find(change => change.field === 'title')?.before, '7')
  assert.equal(changes.find(change => change.field === 'featured')?.after, 'true')
  assert.equal(changes.find(change => change.field === 'parameters.1.value')?.before, '8.5')
  assert.equal(changes.some(change => change.field === 'description'), false)
  assert.equal(changes.some(change => change.field === 'model'), false)
})

test('missing text fields are shown as empty', () => {
  const added = versionChanges({}, { title: '新标题', model: 'M-1' })
  assert.deepEqual(added, [
    { field: 'title', label: '标题', before: '（空）', after: '新标题' },
    { field: 'model', label: '型号', before: '（空）', after: 'M-1' },
  ])
  const removed = versionChanges({ slug: 'old-slug' }, {})
  assert.deepEqual(removed, [
    { field: 'slug', label: '网址', before: 'old-slug', after: '（空）' },
  ])
})

test('relationship lists accept object refs, long lists and unnamed rows', () => {
  const changes = versionChanges(
    {
      products: [{ id: 1 }, 2, { id: 3 }, 4],
      gallery: [{ id: 1, image: { id: 5 }, caption: '旧说明' }, { id: 3 }],
    },
    {
      products: [{ id: 1 }, { id: 2 }, { id: 3 }, 4, { id: 5 }],
      gallery: [{ id: 1, image: { id: 6 }, caption: '新说明' }, { id: 2 }],
    },
  )
  const products = changes.find(change => change.field === 'products')
  assert.equal(products?.before, '#1 → #2 → #3 等 4 项')
  assert.equal(products?.after, '#1 → #2 → #3 等 5 项')
  assert.equal(changes.find(change => change.field === 'gallery.3.removed')?.before, '#3')
  assert.equal(changes.find(change => change.field === 'gallery.2.added')?.after, '#2')
  assert.equal(changes.find(change => change.field === 'gallery.1.image')?.afterImage, 6)
  assert.equal(changes.find(change => change.field === 'gallery.1.caption')?.after, '新说明')
})

test('ordering more than three rows reports the trailing count', () => {
  const rows = [1, 2, 3, 4].map(id => ({ id, text: `行${id}` }))
  const changes = versionChanges({ features: rows }, { features: [...rows].reverse() })
  const order = changes.find(change => change.field === 'features.order')
  assert.match(order?.before ?? '', /^行1 → 行2 → 行3 → 行4 等 4 项$/)
  assert.match(order?.after ?? '', /^行4 → 行3 → 行2 → 行1 等 4 项$/)
})

test('invalid and object media references fall back to text covers', () => {
  const changes = versionChanges(
    { image: { id: 'not-a-number' }, imagePath: '/spaq/a.webp' },
    { image: { id: 9 }, imagePath: '/spaq/b.webp' },
  )
  const cover = changes.find(change => change.field === 'image')
  assert.equal(cover?.kind, 'image')
  assert.equal(cover?.before, '/spaq/a.webp')
  assert.equal(cover?.after, '媒体 #9')
})

test('non-array legacy values compare against an empty list', () => {
  const changes = versionChanges(
    { sections: '旧正文', applications: { text: '旧应用' } },
    { sections: [{ heading: '新段落', text: '新正文' }], applications: [{ text: '新应用' }] },
  )
  assert.ok(changes.some(change => change.field === 'sections'))
  assert.ok(changes.some(change => change.field === 'sections.0'))
  assert.ok(changes.some(change => change.field === 'applications.0'))
})
