import type { Case, Product } from '@/payload-types'
import { relatedTo } from './catalog'

/**
 * 为全站 35 款产品建立高相关度的代表应用案例优先级映射。
 * 若后台案例已通过 `case.products` 手动绑定了当前产品，始终优先置顶后台手动绑定的案例。
 */
const PRODUCT_CASE_MAP: Record<string, string[]> = {
  // 执法取证与食药环侦
  'efd-f-pro': ['public-security-application', 'huli-public-security-lab', 'ningxia-agricultural-enforcement'],
  'efd-f': ['hubei-pesticide-screening', 'public-security-application', 'huli-public-security-lab'],
  'efd-f1560': ['huli-public-security-lab', 'public-security-application', 'xiamen-farm-records'],
  'efd-f1050': ['huli-public-security-lab', 'public-security-application', 'zhejiang-input-supervision'],
  'efd-f600': ['public-security-application', 'ningxia-agricultural-enforcement', 'huli-public-security-lab'],
  'efd-f1180': ['huli-public-security-lab', 'fujian-fishery-training', 'public-security-application'],
  'efd-fsb02': ['ningxia-agricultural-enforcement', 'huli-public-security-lab', 'zhejiang-input-supervision'],
  'efd-fs3000': ['huli-public-security-lab', 'public-security-application', 'ningxia-agricultural-enforcement'],
  'efd-icheck': ['huli-public-security-lab', 'zhejiang-input-supervision', 'xiamen-farm-records'],
  'fd-f1160': ['public-security-application', 'huli-public-security-lab', 'ningxia-agricultural-enforcement'],
  'efd-f1150': ['huli-public-security-lab', 'xiamen-farm-records', 'public-security-application'],
  'fd-fs3000': ['huli-public-security-lab', 'public-security-application', 'zhejiang-input-supervision'],
  'fe-f1120': ['fujian-fishery-training', 'huli-public-security-lab', 'ningxia-agricultural-enforcement'],
  'shfri-mfd02f': ['public-security-application', 'huli-public-security-lab', 'hydrogen-monitoring-research'],

  // 农业综合执法与农兽残快检硬件
  'agr-fpro': ['hubei-pesticide-screening', 'hubei-pesticide-crackdown', 'moa-guangxi-training'],
  'agr-f1510': ['xiamen-farm-records', 'zhejiang-input-supervision', 'hubei-enforcement-training'],
  'agr-f1560': ['xiamen-farm-records', 'ningxia-agricultural-enforcement', 'zhejiang-input-supervision'],
  'agr-f1060': ['xiamen-farm-records', 'hubei-enforcement-training', 'moa-guangxi-training'],
  'agr-f600': ['ningxia-agricultural-enforcement', 'xiamen-farm-records', 'zhejiang-input-supervision'],
  'agr-e10s': ['ningxia-agricultural-enforcement', 'fujian-fishery-training', 'moa-harbin-training'],

  // 行业数字化与监管软件平台
  'food-environment-platform': ['public-security-application', 'huli-public-security-lab', 'ningxia-agricultural-enforcement'],
  'device-data-platform': ['public-security-application', 'xiamen-farm-records', 'huli-public-security-lab'],
  'smart-agriculture': ['xiamen-farm-records', 'zhejiang-input-supervision', 'ningxia-agricultural-enforcement'],
  'farm-records': ['xiamen-farm-records', 'zhejiang-input-supervision', 'hubei-pesticide-screening'],
  'agricultural-enforcement-platform': ['ningxia-agricultural-enforcement', 'zhejiang-enforcement-training', 'moa-harbin-training'],
  'soil-survey': ['xiamen-farm-records', 'ningxia-agricultural-enforcement', 'zhejiang-input-supervision'],
  'market-testing': ['xiamen-farm-records', 'huli-public-security-lab', 'zhejiang-input-supervision'],

  // 工业在线质谱与实验室精密分析仪器
  'ptr-tof-ms-6500-vocs': ['hydrogen-monitoring-research', 'public-security-application', 'huli-public-security-lab'],
  'uvp-tof-ms-2500-lite': ['hydrogen-monitoring-research', 'huli-public-security-lab', 'public-security-application'],
  'zhz-bd950': ['huli-public-security-lab', 'hydrogen-monitoring-research', 'zhejiang-input-supervision'],
  'zhz-bd980': ['huli-public-security-lab', 'hydrogen-monitoring-research', 'zhejiang-input-supervision'],
  'zhz-bd855': ['huli-public-security-lab', 'hydrogen-monitoring-research', 'zhejiang-input-supervision'],
  'zhz-fd917': ['hydrogen-monitoring-research', 'huli-public-security-lab', 'zhejiang-input-supervision'],
  'zhz-fd915': ['hydrogen-monitoring-research', 'huli-public-security-lab', 'zhejiang-input-supervision'],
  'zhz-fd882': ['hydrogen-monitoring-research', 'huli-public-security-lab', 'zhejiang-input-supervision'],

  // 校园食安设备与阳光智慧食堂平台
  'school-morning-check': ['xiamen-farm-records', 'huli-public-security-lab', 'public-security-application'],
  'school-sample-station': ['xiamen-farm-records', 'huli-public-security-lab', 'zhejiang-input-supervision'],
  'school-sample-cabinet': ['xiamen-farm-records', 'huli-public-security-lab', 'ningxia-agricultural-enforcement'],
  'school-sample-workstation': ['xiamen-farm-records', 'huli-public-security-lab', 'public-security-application'],
  'school-edge-box': ['public-security-application', 'xiamen-farm-records', 'huli-public-security-lab'],
  'school-food-safety-platform': ['xiamen-farm-records', 'public-security-application', 'huli-public-security-lab'],
}

function solutionIdsOf(value: Product['solutions'] | Case['solutions']): Set<string | number> {
  const ids = new Set<string | number>()
  for (const item of value || []) {
    if (typeof item === 'number' || typeof item === 'string') ids.add(item)
    else if (item && typeof item === 'object' && 'id' in item && item.id != null) ids.add(item.id)
  }
  return ids
}

export function casesForProduct(product: Product, cases: Case[], limit = 3): Case[] {
  const picked: Case[] = []
  const seen = new Set<string>()
  const push = (item?: Case) => {
    if (!item || seen.has(item.slug) || picked.length >= limit) return
    seen.add(item.slug)
    picked.push(item)
  }

  // 1. 后台显式勾选了该产品的案例最优先
  for (const item of cases) {
    if (relatedTo((item as { products?: unknown }).products as Product['solutions'], product.id)) {
      push(item)
    }
  }

  // 2. 产品线精准示范案例映射
  const bySlug = new Map(cases.map(item => [item.slug, item]))
  for (const slug of PRODUCT_CASE_MAP[product.slug] || []) {
    push(bySlug.get(slug))
  }

  // 3. 同行业方案关联兜底
  if (picked.length < limit) {
    const prodSolutions = solutionIdsOf(product.solutions)
    for (const item of cases) {
      const caseSolutions = solutionIdsOf(item.solutions)
      for (const id of prodSolutions) {
        if (caseSolutions.has(id)) {
          push(item)
          break
        }
      }
    }
  }

  // 4. 全局标杆案例兜底（防止未来新增未归类产品时出现空区块）
  for (const item of cases) {
    if (picked.length >= limit) break
    push(item)
  }

  return picked
}

export type StructuredSectionCard = {
  heading: string
  items: string[]
}

const OVERVIEW_HEADING_RE = /^(技术特点与核心原理|技术特点与系统概述|Technology and core principle|Technology overview)$/i
const SCOPE_HEADING_RE = /(场景|应用|涵盖指标|检测能力|Applications|Typical applications|Test capability)/i

function normalizeCompareText(value: string) {
  return value.replace(/[\s，。、；：,.!?;:"""''（）()\-—]/g, '').toLowerCase()
}

function splitRichParagraph(text: string): string[] {
  const lines = text
    .split(/\r?\n+/)
    .map(line => line.replace(/^[•·-]\s*/, '').trim())
    .filter(Boolean)

  if (lines.length <= 1) return [text.trim()]

  // 将短小标题行与紧随其后的要点合并，避免出现孤零零的两三个字单行
  const merged: string[] = []
  for (let i = 0; i < lines.length; i++) {
    const cur = lines[i]
    const next = lines[i + 1]
    if (cur.length <= 16 && !/[。；.!?;:：—]/.test(cur) && next) {
      merged.push(`${cur}：${next}`)
      i++
    } else {
      merged.push(cur)
    }
  }
  return merged
}

/**
 * 将产品 sections 整理为直观平铺的「功能优势卡片」与「应用场景及指标卡片」，
 * 自动剔除与首屏简介重复的概述段落，告别折叠抽屉与冗长纯文本堆砌。
 */
export function structureProductSections(product: Pick<Product, 'description' | 'sections'>): {
  featureCards: StructuredSectionCard[]
  scopeCards: StructuredSectionCard[]
} {
  const descNorm = normalizeCompareText(product.description || '')
  const featureCards: StructuredSectionCard[] = []
  const scopeCards: StructuredSectionCard[] = []

  for (const section of product.sections || []) {
    const heading = (section.heading || '').trim()
    const rawText = (section.text || '').trim()
    if (!rawText || /^(主要技术参数|Main technical parameters)$/i.test(heading)) continue

    // 处理中英文软件平台里“概述 + 平台优势 / Platform advantages ...”合在一段的情况
    if (OVERVIEW_HEADING_RE.test(heading) && /(?:平台优势|Platform advantages)\s+/i.test(rawText)) {
      const parts = rawText.split(/(?:平台优势|Platform advantages)\s+/i)
      const advPart = parts[1]?.trim()
      if (advPart) {
        if (advPart.includes('○')) {
          const matches = [...advPart.matchAll(/([^\s○。！？]{2,20})\s*○\s*([^○]+?)(?=\s+[^\s○。！？]{2,20}\s*○|$)/g)]
          for (const m of matches) {
            const subItems = m[2].split(/\s*○\s*/).map(s => s.trim()).filter(Boolean)
            featureCards.push({ heading: m[1].trim(), items: subItems })
          }
        } else {
          for (const line of splitRichParagraph(advPart)) {
            const dashMatch = /^([^—：:]{2,44})\s*(?:—|：|:)\s*(.+)$/.exec(line)
            if (dashMatch) {
              featureCards.push({ heading: dashMatch[1].trim(), items: [dashMatch[2].trim()] })
            } else {
              featureCards.push({ heading: 'Platform advantage', items: [line] })
            }
          }
        }
      }
      continue
    }

    const secNorm = normalizeCompareText(rawText)
    // 若第一段概述与首屏已平铺展示的 description 内容相同或包含 description，跳过重复段
    if (
      OVERVIEW_HEADING_RE.test(heading) &&
      (secNorm === descNorm || secNorm.includes(descNorm) || descNorm.includes(secNorm))
    ) {
      continue
    }

    if (SCOPE_HEADING_RE.test(heading)) {
      scopeCards.push({
        heading: heading || '适用场景',
        items: splitRichParagraph(rawText),
      })
      continue
    }

    // 如果是合并在一起的“产品核心优势 / Core advantages / Platform advantages”，拆成多张清爽子卡片
    if (/^(产品核心优势|Core advantages|Platform advantages)$/i.test(heading)) {
      // 处理实验室滴定仪等无换行单行“小标题 正文。 下一小标题 正文。”格式
      if (!rawText.includes('\n') && !rawText.includes('•')) {
        const inlineParts = [...rawText.matchAll(/(?:^|[。！？]\s+)([^\s。！？]{2,14})\s+([\s\S]+?(?=[。！？]\s+[^\s。！？]{2,14}\s+|$))/g)]
        if (inlineParts.length >= 2) {
          for (const m of inlineParts) {
            const body = m[2].trim()
            featureCards.push({ heading: m[1].trim(), items: [/[。！？]$/.test(body) ? body : `${body}。`] })
          }
          continue
        }
      }

      const lines = rawText.split(/\r?\n/).map(l => l.trim()).filter(Boolean)
      let current: StructuredSectionCard | null = null
      for (const line of lines) {
        const isBullet = /^[•·-]\s*/.test(line)
        const clean = line.replace(/^[•·-]\s*/, '').trim()
        const dashMatch = !isBullet ? /^([^—]{2,36})\s+—\s+(.+)$/.exec(clean) : null
        if (dashMatch) {
          featureCards.push({ heading: dashMatch[1].trim(), items: [dashMatch[2].trim()] })
          current = null
        } else if (!isBullet && clean.length <= 28) {
          current = { heading: clean, items: [] }
          featureCards.push(current)
        } else if (isBullet) {
          // 检查 bullet 行末尾是否粘连了下一个分组短标题（如“...准确高效。 融合智能化技术”或“智能预警信息 即时即地检测”）
          const trailingHeading =
            /^(.+[。！？.!?])\s+([^\s。！？.!?]{2,16}(?:\s+[^\s。！？.!?]{2,10})?)$/.exec(clean) ||
            /^([^\s。！？.!?]{3,12})\s+((?:即时即地检测|定制装备\s*应用广泛|定制项目\s*应用广泛|智能化软件系统|强大功能及模块化))$/.exec(clean)
          if (trailingHeading) {
            if (!current) {
              current = { heading, items: [] }
              featureCards.push(current)
            }
            current.items.push(trailingHeading[1].trim())
            current = { heading: trailingHeading[2].trim(), items: [] }
            featureCards.push(current)
          } else {
            if (!current) {
              current = { heading, items: [] }
              featureCards.push(current)
            }
            current.items.push(clean)
          }
        } else {
          featureCards.push({ heading, items: splitRichParagraph(clean) })
        }
      }
      continue
    }

    featureCards.push({
      heading: heading || '核心特性',
      items: splitRichParagraph(rawText),
    })
  }

  return {
    featureCards: featureCards.filter(card => card.items.length > 0),
    scopeCards: scopeCards.filter(card => card.items.length > 0),
  }
}
