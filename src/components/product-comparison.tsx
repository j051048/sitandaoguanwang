'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { ProductCardImage } from './product-card-image'
import { ArrowUpRight, Search, X } from 'lucide-react'
import { dict, localeHref, type Locale } from '@/lib/i18n'
import { inquirySubject } from '@/lib/inquiry-subject'
import { matchesSearch } from '@/lib/bilingual-search'
import { comparisonParameterRows, comparisonSelection, MAX_COMPARISON_PRODUCTS, rowHasDifference, type ComparisonProduct } from '@/lib/comparison'
import { syncCompareStorage } from './compare-basket'

export function ProductComparison({ products, initialSelection, locale }: { products: ComparisonProduct[]; initialSelection: string[]; locale: Locale }) {
  const t = dict(locale)
  const en = locale === 'en'
  const [slugs, setSlugs] = useState(() => comparisonSelection(initialSelection, products))
  const [term, setTerm] = useState('')
  const [category, setCategory] = useState('')
  const [differences, setDifferences] = useState(false)
  useEffect(() => {
    const restore = () => setSlugs(comparisonSelection(new URLSearchParams(window.location.search).getAll('product'), products))
    window.addEventListener('popstate', restore)
    return () => window.removeEventListener('popstate', restore)
  }, [products])
  const updateSelection = (next: string[]) => {
    const valid = comparisonSelection(next, products)
    setSlugs(valid)
    syncCompareStorage(
      valid.flatMap((slug) => {
        const found = products.find((p) => p.slug === slug)
        return found ? [{ slug: found.slug, label: found.displayModel }] : []
      }),
    )
    const url = new URL(window.location.href)
    url.searchParams.delete('product')
    valid.forEach(slug => url.searchParams.append('product', slug))
    window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`)
  }
  const selected = slugs.flatMap(slug => products.filter(product => product.slug === slug))
  const visible = products.filter(product => (!category || product.category === category) && matchesSearch(product.searchText, term))
  const categoryOptions = [...new Map(products.map(product => [product.category, product.categoryLabel])).entries()]
  const rows = [
    ...(selected.some(product => !product.software && product.model)
      ? [{ label: t.modelLabel, values: selected.map(product => (product.software ? '不参与硬件型号比较' : product.model ?? product.displayModel ?? '待补型号')) }]
      : []),
    { label: t.compareCategory, values: selected.map(product => product.categoryLabel) },
    { label: t.compareIntro, values: selected.map(product => product.description) },
    ...(selected.some(product => product.principle) ? [{ label: t.principleLabel, values: selected.map(product => product.principle || t.compareNeedsSpec) }] : []),
    ...comparisonParameterRows(selected.filter(product => !product.software), t.compareNeedsSpec),
  ]
  const hasMissingParameter = rows.some(row => row.values.includes(t.compareNeedsSpec))
  const hasSoftware = selected.some(product => product.software)
  const shownRows = differences && selected.length > 1 ? rows.filter(row => rowHasDifference(row.values)) : rows
  return <div className="comparison-tool">
    <section className="comparison-picker" aria-labelledby="compare-picker">
      <h2 className="section-subtitle" id="compare-picker">{t.comparePicker}</h2>
      <div className="comparison-controls">
        <label className="search-input"><Search size={18} /><span className="sr-only">{t.productSearchAria}</span><input type="search" value={term} maxLength={100} placeholder={t.productSearchPlaceholder} onChange={event => setTerm(event.target.value)} /></label>
        <label className="comparison-category"><span>{t.categories}</span><select aria-label={t.categories} value={category} onChange={event => setCategory(event.target.value)}><option value="">{t.allProducts}</option>{categoryOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
      </div>
      <p className="source-note" id="comparison-limit">{t.compareNote}</p>
      <div className="comparison-selection" aria-live="polite"><span>{en ? `Selected ${slugs.length} / 3` : `已选 ${slugs.length} / 3`}</span>{selected.map(product => <button key={product.slug} type="button" onClick={() => updateSelection(slugs.filter(slug => slug !== product.slug))} aria-label={`${en ? 'Remove' : '移除'} ${product.title}`}>{product.title}<X size={15} /></button>)}</div>
      <fieldset className="comparison-fieldset" aria-labelledby="compare-picker" aria-describedby="comparison-limit"><div className="compare-options">{visible.map(product => <label key={product.slug}><input type="checkbox" value={product.slug} checked={slugs.includes(product.slug)} disabled={!slugs.includes(product.slug) && slugs.length >= MAX_COMPARISON_PRODUCTS} onChange={event => updateSelection(event.target.checked ? [...slugs, product.slug] : slugs.filter(slug => slug !== product.slug))} /><span>{product.title}<small>{product.model ? `${product.model} · ${product.categoryLabel}` : product.categoryLabel}</small></span></label>)}</div></fieldset>
      {!visible.length && <p role="status">{t.noMatchingProducts}</p>}
    </section>
    {selected.length ? <section aria-label={t.compareTitle} className="comparison-result">
      <div className="comparison-result-heading"><h2 className="section-subtitle">{t.compareTitle}</h2><label><input type="checkbox" checked={differences} disabled={selected.length < 2} onChange={event => setDifferences(event.target.checked)} />{en ? 'Show differences only' : '只看差异'}</label></div>
      <div className="table-wrap"><table className="comparison"><thead><tr><th scope="col">{t.compareItem}</th>{selected.map(product => <th key={product.id} scope="col"><span className="comparison-photo"><ProductCardImage src={product.image} title={product.title} placeholder={en ? 'Photo pending verification' : '设备实拍待核实'} sizes="160px" priority /></span><Link href={localeHref(`/products/${product.slug}`, locale)}>{product.title}</Link></th>)}</tr></thead><tbody>{shownRows.map((row, index) => <tr key={`${row.label}-${index}`} className={selected.length > 1 && rowHasDifference(row.values) ? 'comparison-different' : undefined}><th scope="row">{row.label}</th>{row.values.map((value, column) => <td key={selected[column].id}>{value}</td>)}</tr>)}
        <tr><th scope="row">{en ? 'Source' : '参数依据'}</th>{selected.map(product =>
          <td key={product.id}><Link className="text-link" href={localeHref(`/products/${product.slug}`, locale) + '#parameters'}>
            {en ? 'Review published specifications' : '核对公开参数'} <ArrowUpRight size={16} />
          </Link></td>)}</tr>
        </tbody><tfoot><tr><th scope="row">{t.compareMore}</th>{selected.map(product => <td key={product.id}><Link className="text-link" href={`${localeHref('/contact', locale)}?intent=product&mode=quote&subject=${encodeURIComponent(inquirySubject(product))}#inquiry-form`}>{t.compareAsk}<ArrowUpRight size={16} /></Link></td>)}</tr></tfoot></table></div>
      <p className="source-note">{t.specNote} {selected.some(product => !product.parameters?.length) && t.specNoteEmpty}{hasMissingParameter && <> {t.compareMissingNote}</>}</p>
      {hasSoftware && <p className="source-note comparison-software-note">{en ? 'Software platforms have no hardware model or version label; deployment, interfaces and scope are confirmed per project, so their rows are excluded from the hardware parameter table.' : '软件平台没有硬件型号与版本号，部署方式、接口与上线范围按项目确认，因此不进入硬件参数对比表。'}</p>}
    </section> : <p className="comparison-start">{en ? 'Select products above to compare published parameters.' : '在上方选择产品，逐项比较已公开参数。'}</p>}
  </div>
}
