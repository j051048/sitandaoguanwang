import type { Locale } from '@/lib/i18n'

/**
 * D02：区分硬件、软件平台与服务。
 * 目录里 7 条“软件平台”记录的 model 字段只是占位（值就是“软件平台”），
 * 没有可核实的版本号，因此软件记录不展示型号/版本，改为展示类型与部署方式；
 * 硬件仍要求型号必填。productKind 由后台字段显式覆盖，缺省按分类推断，兼容旧数据。
 */
export type ProductKind = 'hardware' | 'software' | 'service'

const SOFTWARE_CATEGORIES = new Set(['digital-platforms'])
export const PRODUCT_KIND_LABELS: Record<ProductKind, { zh: string; en: string }> = {
  hardware: { zh: '硬件设备', en: 'Hardware' },
  software: { zh: '软件平台', en: 'Software platform' },
  service: { zh: '服务', en: 'Service' },
}
const DEPLOYMENT_LABELS = /部署|客户端|系统架构|架构|交付/

type KindSource = {
  slug: string
  category?: string | null
  productKind?: string | null
  deployment?: string | null
  softwareVersion?: string | null
  model?: string | null
  parameters?: Array<{ label?: string | null; value?: string | null }> | null
}

export function productKindOf(product: KindSource): ProductKind {
  const explicit = product.productKind
  if (explicit === 'hardware' || explicit === 'software' || explicit === 'service') return explicit
  return SOFTWARE_CATEGORIES.has(product.category ?? '') ? 'software' : 'hardware'
}

export function isSoftwareProduct(product: KindSource) {
  return productKindOf(product) === 'software'
}

/** 硬件返回登记型号；软件返回 null（不虚构型号/版本）。 */
export function modelOf(product: KindSource): string | null {
  if (isSoftwareProduct(product)) return null
  const model = (product as { model?: string | null }).model?.trim()
  return model ? model : null
}

/** 列表/详情统一展示文案：软件只讲类型与部署，不冒充型号。 */
export function displayModel(product: KindSource, locale: Locale = 'zh') {
  const kind = productKindOf(product)
  if (kind === 'software') {
    const deployment = deploymentOf(product, locale)
    return locale === 'en' ? `Software platform · ${deployment}` : `软件平台 · ${deployment}`
  }
  return modelOf(product) ?? (locale === 'en' ? PRODUCT_KIND_LABELS[kind].en : PRODUCT_KIND_LABELS[kind].zh)
}

/** 部署方式取自真实参数（客户端/部署/架构），没有就如实写“按项目确认”。 */
export function deploymentOf(product: KindSource, locale: Locale = 'zh'): string {
  const explicit = product.deployment?.trim()
  if (explicit) return explicit
  const parameters = ((product as { parameters?: Array<{ label?: string | null; value?: string | null }> | null }).parameters ?? [])
  const match = parameters.find((item) => item.label && DEPLOYMENT_LABELS.test(item.label))
  if (match?.value) return match.value.length > 48 ? `${match.value.slice(0, 48)}…` : match.value
  return locale === 'en' ? 'deployment confirmed per project' : '部署方式按项目确认'
}

/** 软件版本只在后台明确填写时展示；没有就不显示任何版本字样。 */
export function softwareVersionOf(product: KindSource): string | null {
  const version = product.softwareVersion?.trim()
  return version ? version : null
}

export function softwareDisclosure(locale: Locale = 'zh') {
  return locale === 'en'
    ? 'Software platforms have no hardware model or version label. Deployment, interfaces and scope are confirmed per project.'
    : '软件平台没有硬件型号与版本号，部署方式、接口与上线范围按项目确认。'
}

/** 产品对比只比较硬件参数，软件平台单独提示，不混进硬件参数表。 */
export function compareWithHardware(product: KindSource) {
  return !isSoftwareProduct(product)
}
