'use client'

import { clearTranslation } from '@/lib/english-merge'
import { useDocumentInfo, useField, useFormFields } from '@payloadcms/ui'
import { localizeArticle, localizeCase, localizeProduct, localizeSolution } from '../lib/content-i18n'

const localizers = { products: localizeProduct, solutions: localizeSolution, articles: localizeArticle, cases: localizeCase }
const labels = { coverAltEn: '封面说明', seoTitleEn: '搜索标题', seoDescriptionEn: '搜索描述', labelEn: '参数名', valueEn: '参数值', englishTitle: '标题', englishDescription: '简介', englishBody: '正文' }

export function EnglishReference({ path, readOnly }: { path: string; readOnly?: boolean }) {
  const { collectionSlug } = useDocumentInfo()
  const { value, setValue } = useField<string>({ path })
  const key = path.split('.').pop() as keyof typeof labels
  const paired = path.replace(/En$/, '')
  const clearing = value === clearTranslation
  const slug = useFormFields(([fields]) => String(fields.slug?.value || ''))
  const source = useFormFields(([fields]) => {
    if (paired !== path) return String(fields[paired]?.value || '')
    if (path !== 'englishBody') return String(fields[path === 'englishTitle' ? 'title' : 'description']?.value || '')
    return Object.keys(fields).filter(key => /^sections\.\d+\.(heading|text)$/.test(key))
      .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
      .map(key => fields[key].value).filter(Boolean).join('\n')
  })
  const parameter = useFormFields(([fields]) => {
    if (key !== 'labelEn' && key !== 'valueEn') return ''
    const base = path.substring(0, path.lastIndexOf('.') + 1)
    const label = String(fields[base + 'label']?.value || '')
    const value = String(fields[base + 'value']?.value || '')
    const localized = localizeProduct({ slug, parameters: [{ label, value }] }, 'en') as { parameters: {label: string; value: string}[]; parametersMissing?: number }
    if (localized.parametersMissing || !localized.parameters.length) return ''
    return localized.parameters[0][key === 'labelEn' ? 'label' : 'value']
  })
  const localize = localizers[collectionSlug as keyof typeof localizers]
  const reference = localize({ slug, title: '', description: '', sections: [] as { heading?: string; text: string }[] }, 'en')
  const fallback = paired !== path ? parameter : path === 'englishBody'
    ? reference.sections.map(section => (section.heading ? '## ' + section.heading + '\n' : '') + section.text).join('\n\n')
    : path === 'englishTitle' ? reference.title : reference.description
  const label = labels[key]
  const hint = fallback ? '已有英文资料' : key === 'coverAltEn' ? '英文页标题' : key === 'seoTitleEn' || key === 'seoDescriptionEn' ? '中文搜索信息或页面内容' : '中文原文'
  return <div className="zhz-en-field">
    <div><strong>中文{label}</strong><p>{source || '中文尚未填写'}</p></div>
    <div>
      <label htmlFor={'field-' + path}>英文{label}</label>
      <textarea id={'field-' + path} lang="en" readOnly={readOnly} value={clearing ? '' : value || ''}
        placeholder={fallback || '暂无英文内容'} rows={path === 'englishBody' ? 9 : path === 'englishTitle' ? 2 : 4}
        onChange={event => setValue(event.target.value)} />
      {!value && fallback && !readOnly && <button type="button" onClick={() => setValue(fallback)}>载入现有英文{label}后修改</button>}
      <small>{clearing ? '已选择清空，保存后使用' + hint : value?.trim() ? '已填写英文' : '未填写，已有译文会保留；缺译时使用' + hint}</small>
      {!readOnly && !!value?.trim() && !clearing && <button type="button" onClick={() => {
        if (window.confirm('确定清空英文' + label + '？保存后将使用' + hint + '。')) setValue(clearTranslation)
      }}>清空英文{label}</button>}
      <small>{path === 'englishBody' ? '空行分段。小标题用 ## 加空格起行，下一行写正文。' : ''}留空保留已有译文，随本稿一起保存和发布。</small>
    </div>
  </div>
}
