import uiCopy from './english-ui.generated.json'
import { industryMetaEn } from './constants'
import type { Locale } from './i18n'

const strings = (uiCopy as { strings: Record<string, string> }).strings
const extraStrings: Record<string, string> = {
  '海洋监测与观测': 'Ocean monitoring & observation',
  '海洋生态与防灾减灾': 'Marine ecology & disaster prevention',
  '餐饮智慧管理': 'Catering smart management',
  '食品安全智能管理': 'Food safety intelligence management',
  '行业专业定制系列': 'Industry-custom series',
  '油类质量监测系列': 'Oil quality monitoring series',
  '粮食质量检测系列': 'Grain quality testing series',
  '农产品/水产品质量安全': 'Agricultural & aquatic product safety',
  '全国统一服务热线：400-855-8955（按 2 号键进入售后专线，按 4 号键进入投诉建议专线）。': 'National service hotline: 400-855-8955 (press 2 for after-sales support, press 4 for complaints and suggestions).',
  'iSEA 走航式（实验室）海水营养盐自动分析仪': 'iSEA Underway (Laboratory) Seawater Nutrient Automatic Analyzer',
  'iSEA-斯坦道 STD 900 走航式（实验室）海水营养盐自动分析仪，5 参数同步检测，适用于科考船、近海与河口走航监测及实验室分析。': 'The iSEA Standards STD 900 underway (laboratory) seawater nutrient analyzer measures five parameters simultaneously for research vessels, coastal and estuarine underway monitoring, and laboratory analysis.',
  '海水原位监测装备': 'In-situ Seawater Monitoring Equipment',
  '海洋生态监测装备': 'Marine Ecological Monitoring Equipment',
  '海洋监测系统': 'Marine Monitoring Systems',
  '原位海洋监测装备': 'In-situ marine monitoring equipment',
  '厦门转识成智海洋科技有限公司': 'Xiamen Zhuanshi Chengzhi Marine Technology Co., Ltd.',
}

/**
 * Translate a known CMS/UI string while preserving unknown values verbatim.
 * Surrounding whitespace is kept because some inline labels are glued to numbers.
 */
export function enText(value: string): string {
  if (!value) return value
  const trimmed = value.trim()
  const translated = strings[trimmed] || extraStrings[trimmed]
  if (!translated) return value
  const leading = value.slice(0, value.indexOf(trimmed))
  const trailing = value.slice(value.indexOf(trimmed) + trimmed.length)
  return `${leading}${translated}${trailing}`
}

/** Shallow translation for flat settings/resources objects. */
export function localizeTextFields<T extends object>(value: T, locale: Locale): T {
  if (locale === 'zh') return value
  const merged = { ...value } as Record<string, unknown>
  for (const [key, item] of Object.entries(value)) {
    if (typeof item === 'string') merged[key] = enText(item)
  }
  return merged as T
}

export function englishGroupLabel(groupSlug: string, fallback: string): string {
  return industryMetaEn[groupSlug]?.title || enText(fallback)
}

/** Format catalogue price expressions for English product pages. */
export function englishPrice(value: string): string {
  const match = value.match(/^[￥¥]\s*([\d,.]+)\s*元(?:\s*\/\s*(\S+))?/)
  if (!match) return value
  const units: Record<string, string> = { 套: 'set', 台: 'unit', 件: 'piece' }
  const unit = match[2] ? units[match[2]] || match[2] : ''
  const amount = Number(match[1].replace(/,/g, ''))
  const formatted = Number.isFinite(amount) ? amount.toLocaleString('en-US') : match[1]
  return `RMB ${formatted}${unit ? ` / ${unit}` : ''}`
}
