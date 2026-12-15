import { existsSync, statSync } from 'node:fs'
import path from 'node:path'

export type ContentDocument = {
  slug: string
  title?: string
  description?: string
  category?: string
  sourceUrl?: string
  evidence?: string
  imagePath?: string
  parameters?: readonly { label?: string | null; value?: string | null }[] | null
  sections?: readonly { heading?: string | null; text?: string | null }[] | null
  solutionSlugs?: readonly string[]
  solutions?: readonly string[]
}

type Translation = {
  description?: string | null
  parameters?: readonly { label?: string | null; value?: string | null }[] | null
  sections?: readonly { heading?: string | null; text?: string | null }[] | null
  gallery?: readonly string[] | null
}

export type ContentCollection = {
  name: string
  route: string
  documents: readonly ContentDocument[]
  translations: Record<string, Translation>
  titles: Record<string, string>
}

export type ParameterEvidence = {
  slug: string
  sourceUrl: string
  sourceFile: string
  rows: readonly {
    label: string
    value: string
    englishLabel: string
    englishValue: string
    sourceField: string
    quote: string
  }[]
}

export type ContentValidationInput = {
  publicDirectory: string
  collections: readonly ContentCollection[]
  categories: readonly string[]
  extraContent?: unknown
  parameterEvidence?: readonly ParameterEvidence[]
}

export type ContentIssue = { code: string; location: string; message: string }

const fixedRoutes = ['/', '/products', '/solutions', '/solutions/school-food-safety', '/support/school-kitchen', '/cases', '/insights', '/about', '/about/qualifications', '/qualifications', '/research', '/support', '/contact', '/privacy', '/search', '/compare']
const blank = (value: string | null | undefined) => !value?.trim()
const han = /[\u3400-\u9fff]/u

/** Validates source records without importing Payload, Next.js or connecting to a database. */
export function validateContent(input: ContentValidationInput) {
  const errors: ContentIssue[] = []
  const warnings: ContentIssue[] = []
  const error = (code: string, location: string, message: string) => errors.push({ code, location, message })
  const warn = (code: string, location: string, message: string) => warnings.push({ code, location, message })
  const routes = new Set(fixedRoutes)
  const solutionSlugs = new Set(input.collections.find(c => c.name === 'solutions')?.documents.map(d => d.slug))
  for (const category of input.categories) routes.add(`/products/category/${category}`)
  for (const collection of input.collections) {
    for (const doc of collection.documents) {
      routes.add(`/${collection.route}/${doc.slug}`)
    }
  }

  const checkedImages = new Set<string>()
  function checkImage(value: string, location: string) {
    if (checkedImages.has(value)) return
    checkedImages.add(value)
    let pathname: string
    try { pathname = decodeURIComponent(value.split(/[?#]/, 1)[0]) } catch {
      error('image-path', location, `图片路径编码无效：${value}`)
      return
    }
    const target = path.resolve(input.publicDirectory, `.${pathname}`)
    const relative = path.relative(input.publicDirectory, target)
    if (relative.startsWith('..') || path.isAbsolute(relative) || pathname.includes('\\')) {
      error('image-path', location, `图片路径越出 public 目录：${value}`)
    } else if (!existsSync(target) || !statSync(target).isFile()) {
      error('missing-image', location, `图片文件不存在：${value}`)
    }
  }

  function checkLink(value: string, location: string) {
    if (!value.startsWith('/') || value.startsWith('//')) return
    let pathname: string
    try { pathname = decodeURIComponent(new URL(value, 'https://content.invalid').pathname) } catch {
      error('internal-link', location, `内部链接无效：${value}`)
      return
    }
    if (pathname.startsWith('/images/')) return checkImage(value, location)
    const withoutLocale = pathname.replace(/^\/en(?=\/|$)/, '') || '/'
    const normalised = withoutLocale.replace(/\/$/, '') || '/'
    if (!routes.has(normalised)) error('internal-link', location, `内部链接没有对应内容：${value}`)
  }

  function walk(value: unknown, location: string, key = '') {
    if (typeof value === 'string') {
      if (value.startsWith('/images/')) checkImage(value, location)
      else if (/^(href|url|link|path)$/i.test(key)) checkLink(value, location)
      for (const match of value.matchAll(/\]\((\/(?!\/)[^\s)]+)\)/g)) checkLink(match[1], location)
    } else if (Array.isArray(value)) value.forEach((item, i) => walk(item, `${location}[${i}]`, key))
    else if (value && typeof value === 'object') {
      for (const [childKey, child] of Object.entries(value)) walk(child, `${location}.${childKey}`, childKey)
    }
  }

  for (const collection of input.collections) {
    const slugs = new Set<string>()
    for (const doc of collection.documents) {
      const location = `${collection.name}/${doc.slug}`
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(doc.slug)) error('invalid-slug', location, 'slug 只能包含小写字母、数字与单个连字符')
      if (slugs.has(doc.slug)) error('duplicate-slug', location, '同一集合存在重复 slug')
      slugs.add(doc.slug)
      if (blank(doc.title) || blank(doc.description)) error('empty-content', location, '标题和简介均须填写')
      for (const slug of [...(doc.solutionSlugs || []), ...(doc.solutions || [])]) {
        if (!solutionSlugs.has(slug)) error('solution-reference', location, `关联方案不存在：${slug}`)
      }
      if (collection.name === 'products') {
        if (!doc.category || !input.categories.includes(doc.category)) error('category-reference', location, `产品分类不存在：${doc.category}`)
        if (blank(doc.evidence)) error('missing-evidence', location, '产品缺少资料来源说明')
        try {
          if (!doc.sourceUrl || !['https:', 'http:'].includes(new URL(doc.sourceUrl).protocol)) throw new Error()
        } catch { error('invalid-source', location, '产品来源须为有效 HTTP(S) URL') }
        if (!doc.parameters?.length) warn('missing-parameters', location, '尚无已确认的结构化参数，需补原始规格资料')
        doc.parameters?.forEach((parameter, i) => {
          if (blank(parameter.label) || blank(parameter.value)) error('empty-parameter', `${location}.parameters[${i}]`, '参数名称和值不能为空')
        })
      }
      const translatedTitle = collection.titles[doc.slug]
      const translation = collection.translations[doc.slug]
      if (blank(translatedTitle) || !translation || blank(translation.description)) error('missing-translation', location, '缺少英文标题或简介')
      if (translation) {
        // English may split one long Chinese section into several readable sections.
        if ((doc.sections?.length || 0) > (translation.sections?.length || 0)) error('section-translation', location, '英文正文段落缺失，须核对原文覆盖')
        if ((doc.parameters?.length || 0) !== (translation.parameters?.length || 0)) error('parameter-translation', location, '中英文结构化参数数量不一致')
        const translatedText = [translatedTitle, translation.description, ...(translation.parameters || []).flatMap(p => [p.label, p.value]), ...(translation.sections || []).flatMap(s => [s.heading, s.text])].filter(Boolean).join('\n')
        if (han.test(translatedText)) error('untranslated-chinese', location, '英文标题、正文或参数含未翻译的中文')
        translation.parameters?.forEach((parameter, i) => {
          if (blank(parameter.label) || blank(parameter.value)) error('empty-translation', `${location}.parameters[${i}]`, '英文参数名称和值不能为空')
        })
      }
      walk(doc, location)
    }
    for (const slug of Object.keys(collection.translations)) {
      if (!slugs.has(slug)) warn('orphan-translation', `${collection.name}/${slug}`, '英文翻译没有对应的当前内容')
    }
  }
  walk(input.extraContent, 'shared')

  const products = input.collections.find(c => c.name === 'products')
  for (const evidence of input.parameterEvidence || []) {
    const location = `evidence/${evidence.slug}`
    const product = products?.documents.find(doc => doc.slug === evidence.slug)
    const translation = products?.translations[evidence.slug]
    if (!product) { error('evidence-reference', location, '参数证据没有对应产品'); continue }
    if (evidence.sourceUrl !== product.sourceUrl || evidence.sourceFile !== 'src/data/products.json') error('evidence-source', location, '证据来源和产品资料来源不一致')
    for (const row of evidence.rows) {
      const sectionIndex = /^sections\[(\d+)\]\.text$/.exec(row.sourceField)
      const source = row.sourceField === 'description' ? product.description : sectionIndex ? product.sections?.[Number(sectionIndex[1])]?.text : undefined
      if (!row.quote || !source?.includes(row.quote)) error('evidence-quote', `${location}/${row.label}`, '原文中找不到参数证据摘录')
      if (!product.parameters?.some(p => p.label === row.label && p.value === row.value)) error('evidence-parameter', `${location}/${row.label}`, '中文参数与核验记录不一致，须重新复核')
      if (!translation?.parameters?.some(p => p.label === row.englishLabel && p.value === row.englishValue)) error('evidence-translation', `${location}/${row.label}`, '英文参数与核验记录不一致，须重新复核')
    }
  }
  return { errors, warnings, checkedImages: checkedImages.size }
}
