export type VersionChange = {
  field: string
  label: string
  before: string
  after: string
  /** 用于在版本对比里直接显示缩略图。 */
  kind?: 'text' | 'image' | 'order' | 'row'
  beforeImage?: number
  afterImage?: number
}

type VersionDoc = Record<string, unknown> | null | undefined
type Row = Record<string, unknown>

const TEXT_FIELDS: [string, string][] = [
  ['title', '标题'],
  ['slug', '网址'],
  ['model', '型号'],
  ['category', '分类'],
  ['description', '简介'],
  ['subtitle', '副标题'],
  ['audience', '适用对象'],
  ['location', '地区'],
  ['principle', '检测原理'],
  ['availability', '供应状态'],
  ['versionLabel', '文件版本'],
  ['evidence', '资料依据'],
  ['authorization', '公开授权'],
  ['sourceUrl', '参考网址'],
  ['featured', '首页展示'],
  ['sortOrder', '顺序'],
  ['linkType', '链接类型'],
  ['customHref', '自定义网址'],
  ['publishedDate', '发布日期'],
  ['coverAlt', '封面说明'], ['coverAltEn', '英文封面说明'],
  ['seoTitleEn', '英文 SEO 标题'], ['seoDescriptionEn', '英文 SEO 描述'],
  ['seoTitle', 'SEO 标题'],
  ['seoDescription', 'SEO 描述'],
  ['englishTitle', '英文标题'],
  ['englishDescription', '英文简介'],
  ['englishBody', '英文正文'],
  ['_status', '状态'],
]

type ArraySpec = {
  name: string
  label: string
  /** 该行里用于识别身份的字段（标题/名称/正文首句）。 */
  title: (row: Row) => string
  /** 需要逐项比较的字段。 */
  fields: [string, string][]
  /** 行内图片字段，用缩略图对比。 */
  image?: string
}

const ARRAYS: ArraySpec[] = [
  {
    name: 'parameters',
    label: '参数',
    title: row => String(row.label || row.value || ''),
    fields: [['label', '参数名称'], ['value', '参数数值'], ['labelEn', '英文名称'], ['valueEn', '英文数值']],
  },
  {
    name: 'sections',
    label: '正文段落',
    title: row => String(row.heading || clip(row.text) || ''),
    fields: [['heading', '段落小标题'], ['text', '段落正文']],
  },
  {
    name: 'gallery',
    label: '现场照片',
    title: row => String(row.caption || ''),
    fields: [['caption', '照片说明']],
    image: 'image',
  },
  {
    name: 'features',
    label: '产品亮点',
    title: row => String(row.text || ''),
    fields: [['text', '内容']],
  },
  {
    name: 'applications',
    label: '应用场景',
    title: row => String(row.text || ''),
    fields: [['text', '内容']],
  },
  {
    name: 'painPoints',
    label: '痛点',
    title: row => String(row.text || ''),
    fields: [['text', '内容']],
  },
  {
    name: 'benefits',
    label: '核心能力',
    title: row => String(row.text || ''),
    fields: [['text', '内容']],
  },
  {
    name: 'steps',
    label: '实施步骤',
    title: row => String(row.text || ''),
    fields: [['text', '内容']],
  },
]

const RELATIONSHIPS: [string, string][] = [
  ['products', '关联产品'],
  ['solutions', '关联方案'],
]

function text(value: unknown) {
  if (value === null || value === undefined) return ''
  if (typeof value === 'string') return value.trim()
  if (typeof value === 'number' || typeof value === 'boolean') return String(value)
  return ''
}

function clip(value: unknown, length = 24) {
  const paragraph = text(value)
  return paragraph.length > length ? paragraph.slice(0, length) + '…' : paragraph
}

function mediaId(value: unknown): number | undefined {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (value && typeof value === 'object') {
    const id = (value as Row).id
    if (typeof id === 'number' && Number.isFinite(id)) return id
  }
  return undefined
}

function relationIds(value: unknown): number[] {
  if (!Array.isArray(value)) return []
  return value.map(item => (typeof item === 'number' ? item : mediaId(item))).filter((id): id is number => typeof id === 'number')
}

function rowId(row: Row): string {
  return row.id !== undefined ? String(row.id) : ''
}

function joinLabels(rows: Row[], title: (row: Row) => string) {
  if (!rows.length) return '（空）'
  const names = rows.slice(0, 3).map(row => title(row) || '#未命名')
  return names.join(' → ') + (rows.length > 3 ? ` 等 ${rows.length} 项` : '')
}

/** 逐行比较数组：按稳定 id 识别“改内容”还是“换顺序”，旧数据没有 id 时退回按位置比较。 */
function diffArray(beforeValue: unknown, afterValue: unknown, spec: ArraySpec, changes: VersionChange[], imageOf: (row: Row) => number | undefined) {
  const left = Array.isArray(beforeValue) ? (beforeValue as Row[]) : []
  const right = Array.isArray(afterValue) ? (afterValue as Row[]) : []
  if (left.length !== right.length) {
    changes.push({ field: spec.name, label: spec.label, before: `${left.length} 项`, after: `${right.length} 项` })
  }
  const keyed = left.every(rowId) && right.every(rowId)
  if (!keyed) {
    const total = Math.max(left.length, right.length)
    for (let index = 0; index < total; index += 1) {
      const a = left[index] ? spec.title(left[index]) : ''
      const b = right[index] ? spec.title(right[index]) : ''
      if (a !== b) {
        changes.push({ field: `${spec.name}.${index}`, label: `${spec.label} 第 ${index + 1} 项`, before: a || '（已删除）', after: b || '（已删除）' })
      } else if (left[index] && right[index]) {
        diffRow(left[index], right[index], spec, `${spec.name}.${index}`, `${spec.label} 第 ${index + 1} 项`, changes, imageOf)
      }
    }
    return
  }
  const beforeById = new Map(left.map(row => [rowId(row), row]))
  const afterById = new Map(right.map(row => [rowId(row), row]))
  for (const [id, row] of beforeById) {
    if (!afterById.has(id)) changes.push({ field: `${spec.name}.${id}.removed`, label: `${spec.label}：移除`, before: spec.title(row) || `#${id}`, after: '（已删除）' })
  }
  for (const [id, row] of afterById) {
    if (!beforeById.has(id)) changes.push({ field: `${spec.name}.${id}.added`, label: `${spec.label}：新增`, before: '（新增）', after: spec.title(row) || `#${id}` })
  }
  const beforeOrder = left.map(rowId).filter(id => afterById.has(id))
  const afterOrder = right.map(rowId).filter(id => beforeById.has(id))
  if (beforeOrder.length > 1 && beforeOrder.join('|') !== afterOrder.join('|')) {
    const names = (ids: string[]) => ids.map(id => spec.title(afterById.get(id) || beforeById.get(id) || {}) || `#${id}`)
    changes.push({
      field: `${spec.name}.order`,
      label: `${spec.label}顺序`,
      before: names(beforeOrder).join(' → ') + (beforeOrder.length > 3 ? ` 等 ${beforeOrder.length} 项` : ''),
      after: names(afterOrder).join(' → ') + (afterOrder.length > 3 ? ` 等 ${afterOrder.length} 项` : ''),
      kind: 'order',
    })
  }
  for (const [id, row] of beforeById) {
    const current = afterById.get(id)
    if (current) diffRow(row, current, spec, `${spec.name}.${id}`, `${spec.label}「${spec.title(row) || `#${id}`}」`, changes, imageOf)
  }
}

function diffRow(before: Row, after: Row, spec: ArraySpec, prefix: string, label: string, changes: VersionChange[], imageOf: (row: Row) => number | undefined) {
  for (const [field, fieldLabel] of spec.fields) {
    const a = text(before[field])
    const b = text(after[field])
    if (a !== b) changes.push({ field: `${prefix}.${field}`, label: `${label}·${fieldLabel}`, before: a || '（空）', after: b || '（空）' })
  }
  if (spec.image) {
    const a = imageOf(before)
    const b = imageOf(after)
    if (a !== b) {
      changes.push({
        field: `${prefix}.${spec.image}`,
        label: `${label}·照片`,
        before: a ? `媒体 #${a}` : '（空）',
        after: b ? `媒体 #${b}` : '（空）',
        kind: 'image',
        beforeImage: a,
        afterImage: b,
      })
    }
  }
}

function coverImage(doc: VersionDoc): number | undefined {
  if (!doc) return undefined
  return mediaId(doc.image) ?? undefined
}

function coverText(doc: VersionDoc) {
  if (!doc) return ''
  const id = mediaId(doc.image)
  return id ? `媒体 #${id}` : text(doc.imagePath)
}

/**
 * Builds a human-readable change list between an older saved version and the
 * current draft. Internal ids and timestamps are ignored on purpose.
 */
export function versionChanges(previous: VersionDoc, current: VersionDoc): VersionChange[] {
  if (!previous || !current) return []
  const changes: VersionChange[] = []
  for (const [field, label] of TEXT_FIELDS) {
    const before = text(previous[field])
    const after = text(current[field])
    if (before !== after) changes.push({ field, label, before: before || '（空）', after: after || '（空）' })
  }
  for (const spec of ARRAYS) diffArray(previous[spec.name], current[spec.name], spec, changes, row => (spec.image ? mediaId(row[spec.image]) : undefined))
  for (const [field, label] of RELATIONSHIPS) {
    const before = relationIds(previous[field])
    const after = relationIds(current[field])
    if (before.join('|') !== after.join('|')) {
      changes.push({ field, label, before: joinLabels(before.map(id => ({ id })), row => `#${row.id}`), after: joinLabels(after.map(id => ({ id })), row => `#${row.id}`) })
    }
  }
  const beforeImage = coverImage(previous)
  const afterImage = coverImage(current)
  const beforeCover = coverText(previous)
  const afterCover = coverText(current)
  if (beforeCover !== afterCover) {
    changes.push({
      field: 'image',
      label: '封面',
      before: beforeCover || '（空）',
      after: afterCover || '（空）',
      kind: beforeImage || afterImage ? 'image' : 'text',
      beforeImage,
      afterImage,
    })
  }
  return changes
}

/** Version history list label helper for images that need a thumb in the modal. */
export function changeImageIds(changes: VersionChange[]): number[] {
  const ids = new Set<number>()
  for (const change of changes) {
    if (change.beforeImage) ids.add(change.beforeImage)
    if (change.afterImage) ids.add(change.afterImage)
  }
  return [...ids]
}
