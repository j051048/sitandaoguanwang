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

  const topicDefs = [
    {
      title: locale === 'en' ? 'Marine ecological monitoring' : '海洋生态监测与观测',
      subtitle: locale === 'en' ? 'In-situ sensors, nutrient analysers, monitoring buoys and observation systems' : '原位传感器、营养盐分析仪、生态监测浮标与立体现测系统',
      href: localeHref('/solutions#ocean', locale),
      keywords: [
        '海洋监测', '海洋生态', '浮标', '生态监测', '防灾减灾', '赤潮预警', '营养盐', '走航', '原位',
        'marine monitoring', 'ocean buoy', 'nutrient analyser', 'in-situ', 'early warning',
      ],
    },
    {
      title: locale === 'en' ? 'Water-quality monitoring' : '水环境与在线监测',
      subtitle: locale === 'en' ? 'Surface water, groundwater, estuary and aquaculture monitoring' : '地表水、地下水、入海河口与养殖水体在线监测',
      href: localeHref('/solutions#surface-water', locale),
      keywords: [
        '水环境', '水质监测', '地表水', '地下水', '入海口', '饮用水', '湖库', '养殖尾水', '在线监测', '水站',
        'water quality', 'surface water', 'groundwater', 'estuary', 'aquaculture', 'online monitoring',
      ],
    },
    {
      title: locale === 'en' ? 'Food-safety rapid testing' : '食品安全快速检测',
      subtitle: locale === 'en' ? 'Rapid-test instruments for markets, laboratories, catering and field response' : '农残、重金属、劣质油、兽残等现场与实验室快检仪器',
      href: localeHref('/products/category/food-safety', locale),
      keywords: [
        '食品安全', '快检', '农残', '重金属', '劣质油', '兽残', '粮食', '农贸市场', '应急检测',
        'food safety', 'rapid test', 'pesticide residue', 'heavy metal', 'oil testing',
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
      subtitle: locale === 'en' ? 'National High-Tech Enterprise, specialisation awards and joint research' : '国家高新技术企业、专精特新“小巨人”与科研院校联合攻关',
      href: localeHref('/about/qualifications', locale),
      keywords: ['资质', '证书', '荣誉', '高新技术', '专精特新', '产学研', '厦门大学', 'qualifications', 'honours', 'partners'],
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
