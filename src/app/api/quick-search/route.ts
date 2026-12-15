import { NextResponse } from 'next/server'
import { getCatalog } from '@/lib/catalog'
import { localizeCase, localizeProduct, localizeSolution } from '@/lib/content-i18n'
import { bilingualSearchText, matchesSearch } from '@/lib/bilingual-search'
import { productName } from '@/lib/product-presentation'
import { displayModel } from '@/lib/product-kind'
import { localeHref, type Locale } from '@/lib/i18n'

export async function GET(request: Request) {
  const url = new URL(request.url)
  const query = url.searchParams.get('q')?.trim().slice(0, 80) || ''
  const locale: Locale = url.searchParams.get('locale') === 'en' ? 'en' : 'zh'
  if (!query) return NextResponse.json({ topics: [], products: [], solutions: [], cases: [] })

  const catalog = await getCatalog('search')
  const lowerQuery = query.normalize('NFKC').toLocaleLowerCase()
  const schoolPath = localeHref('/solutions/school-food-safety', locale)
  const guidePath = localeHref('/support/school-kitchen', locale)

  const topicDefs = [
    {
      title: locale === 'en' ? 'AI school kitchen' : 'AI 阳光智慧食堂',
      subtitle: locale === 'en' ? 'Interactive lunch safety record & three-portal platform' : '一份午餐的食安档案 · 三端协同校园食安专题',
      href: schoolPath,
      keywords: [
        '校园食安', '校园食堂', '学校食堂', '阳光食堂', '阳光智慧食堂', '食安平台', '三端协同', '食安档案',
        'school kitchen', 'school food safety', 'campus food', 'school canteen',
      ],
    },
    {
      title: locale === 'en' ? 'Sample cabinet & AI weighing station' : '智能留样柜与 AI 留样仪选型',
      subtitle: locale === 'en' ? 'Match retention equipment to existing kitchen fridges or scales' : '按现有冷藏柜、称重打签或新建留样区核对三种配置',
      href: `${schoolPath}#sample-selection`,
      keywords: [
        '留样', '留样柜', '留样仪', '二合一', '称重打签', '食堂留样',
        'sample cabinet', 'sample station', 'sample retention', 'weighing',
      ],
    },
    {
      title: locale === 'en' ? 'School kitchen operations guide' : '学校食堂操作指南',
      subtitle: locale === 'en' ? 'Ingredient tests, retention, menus and patrol records' : '食材快检、留样、带量食谱与巡更记录分步指南',
      href: guidePath,
      keywords: [
        '操作指南', '学校食堂指南', '晨检', '带量食谱', '巡更', '营养公示',
        'operations guide', 'menu planning', 'kitchen guide', 'patrol',
      ],
    },
    {
      title: locale === 'en' ? 'Product parameter comparison' : '产品参数并排对比',
      subtitle: locale === 'en' ? 'Compare up to three instruments side by side' : '选择 2–3 款检测装备，逐项核对已公开技术参数差异',
      href: localeHref('/compare', locale),
      keywords: ['对比', '比较', '参数对比', '选型对比', 'compare', 'comparison'],
    },
    {
      title: locale === 'en' ? 'Qualifications & academic partners' : '荣誉资质与产学研合作',
      subtitle: locale === 'en' ? 'National High-Tech Enterprise & joint research labs' : '国家高新技术企业、双百计划与科研院校联合攻关',
      href: localeHref('/about/qualifications', locale),
      keywords: ['资质', '证书', '高新技术', '双百计划', '产学研', '中科院', '厦门大学', 'qualifications', 'partners'],
    },
  ]

  const topics = topicDefs
    .filter((topic) =>
      topic.keywords.some((kw) => {
        const k = kw.toLocaleLowerCase()
        return k.includes(lowerQuery) || lowerQuery.includes(k)
      }),
    )
    .slice(0, 3)
    .map(({ keywords: _keywords, ...topic }) => topic)

  const products = catalog.products
    .filter((raw) => {
      const enDoc = localizeProduct(raw, 'en')
      return matchesSearch(bilingualSearchText(raw, enDoc), query)
    })
    .slice(0, 6)
    .map((raw) => {
      const product = localizeProduct(raw, locale)
      return {
        title: productName(product),
        model: displayModel(product, locale),
        href: localeHref(`/products/${product.slug}`, locale),
      }
    })

  const solutions = catalog.solutions
    .filter((raw) => {
      const enDoc = localizeSolution(raw, 'en')
      return matchesSearch(bilingualSearchText(raw, enDoc), query)
    })
    .slice(0, 3)
    .map((raw) => {
      const item = localizeSolution(raw, locale)
      return {
        title: item.title,
        subtitle: item.subtitle || item.description.slice(0, 46),
        href: localeHref(`/solutions/${item.slug}`, locale),
      }
    })

  const cases = catalog.cases
    .filter((raw) => {
      const enDoc = localizeCase(raw, 'en')
      return matchesSearch(bilingualSearchText(raw, enDoc), query)
    })
    .slice(0, 3)
    .map((raw) => {
      const item = localizeCase(raw, locale)
      return {
        title: item.title,
        location: item.location || '',
        href: localeHref(`/cases/${item.slug}`, locale),
      }
    })

  return NextResponse.json({ topics, products, solutions, cases })
}
