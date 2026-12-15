import { test } from 'node:test'
import assert from 'node:assert/strict'
import { schoolFirst } from '../src/lib/highlight-order'

const href = (item: { customHref?: string }) => item.customHref || '/solutions/school-food-safety'

test('D03：首页轮播把校园食安内容排到前面，其余保持后台顺序', () => {
  const items = [
    { title: '农事记录平台', customHref: '/solutions/agriculture' },
    { title: '校园食安平台', customHref: '/solutions/school-food-safety' },
    { title: '公检快检设备', customHref: '/products/efd-f1150' },
    { title: 'School canteen pilot', customHref: '/solutions/school-pilot' },
  ]
  const ordered = schoolFirst(items, href)
  assert.deepEqual(ordered.map(item => item.title), ['校园食安平台', 'School canteen pilot', '农事记录平台', '公检快检设备'])
  assert.deepEqual(items.map(item => item.title), ['农事记录平台', '校园食安平台', '公检快检设备', 'School canteen pilot'])
})

test('D03：没有校园内容时顺序不变，单条轮播也能安全排序', () => {
  const items = [{ title: '农业方案', customHref: '/solutions/agriculture' }, { title: '工业方案', customHref: '/solutions/industry' }]
  assert.deepEqual(schoolFirst(items, href).map(item => item.title), ['农业方案', '工业方案'])
  assert.deepEqual(schoolFirst([items[0]], href), [items[0]])
  assert.deepEqual(schoolFirst([], href), [])
})
