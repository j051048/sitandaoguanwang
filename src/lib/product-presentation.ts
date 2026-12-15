import { productPurposeEn } from '@/data/content-en/titles'
import type { Locale } from './i18n'

type ProductText = { title: string; model?: string | null; slug: string; description: string }
const purposes: Record<string, string> = {
  'efd-f-pro': '集成多种检测模块，支持现场勘验与取证。',
  'efd-f': '以拉曼光谱技术开展现场物质筛查。',
  'efd-f1560': '集成三类检测模块，覆盖食品现场快检需求。',
  'efd-f1050': '面向食品药品的免疫层析快速分析。',
  'efd-f600': '手持式设计，便于现场食品安全筛查。',
  'fd-f1160': '多技术融合的便携快检与智能办案装备。',
  'efd-f1150': '分光光度与胶体金双技术，箱仪一体化。',
  'fd-fs3000': '微流控芯片法，现场快速分子检测。',
  'fe-f1120': '三防便携，多通道水质多参数快检。',
  'school-morning-check': '上岗前非接触完成人员身份、健康体征与工装晨检留痕。',
  'school-sample-station': '辅助识别菜品，自动称重并一键打印规范留样标签。',
  'school-sample-cabinet': '双门分区受控冷藏，全程记录开关门、柜温与到期消样。',
  'school-sample-workstation': '留样称重打签与双门冷藏柜一体集成，按餐留样一机闭环。',
  'school-edge-box': '利旧接入后厨监控摄像头，本地边缘识别着装与违规闯入。',
  'school-food-safety-platform': '贯通学校、食堂与监管部门的晨检、快检、留样与公示台账。',
  'efd-f1180': '快速筛查水质理化指标及相关污染物。',
  'efd-fsb02': '用于土壤等环境样品的重金属元素筛查。',
  'efd-fs3000': '以核酸检测方法辅助肉类成分鉴别。',
  'efd-icheck': '用于粮食及相关食品的真菌毒素快检。',
  'food-environment-platform': '连接线索、勘验、检测和业务资料管理。',
  'device-data-platform': '统一管理检测数据、设备与统计分析。',
  'agr-fpro': '支持农资现场检测与执法取证。',
  'agr-f1510': '用于农产品农药、兽药残留快速筛查。',
  'agr-f1560': '组合多种检测方法，服务食品安全快检。',
  'agr-f1060': '面向农产品安全的便携式快速检测。',
  'agr-f600': '手持式农产品与食品安全检测工具。',
  'agr-e10s': '集成移动执法、记录与文书处理工具。',
  'smart-agriculture': '连接农业生产、经营与管理信息。',
  'farm-records': '记录农业生产活动，支持信息查询与管理。',
  'agricultural-enforcement-platform': '组织农业执法记录与业务办理流程。',
  'soil-survey': '汇集地力调查数据，支持查询与分析。',
  'market-testing': '连接市场主体、食品快检与监管记录。',
  'shfri-mfd02f': '面向消防现场的多功能筛查检测。',
  'ptr-tof-ms-6500-vocs': '面向现场VOCs与相关物质的在线监测。',
  'uvp-tof-ms-2500-lite': '用于挥发性物质的实时质谱分析。',
  'zhz-bd950': '支持实验室电位滴定与电化学分析。',
  'zhz-bd980': '用于实验室自动电位滴定分析。',
  'zhz-bd855': '用于实验室自动电位滴定分析。',
  'zhz-fd917': '以卡尔费休法测定样品水分。',
  'zhz-fd915': '以卡尔费休法测定样品水分。',
  'zhz-fd882': '以卡尔费休法测定样品水分。',
}
export function productName(product: ProductText) {
  const model = product.model?.trim()
  return model && product.title.startsWith(model) ? product.title.slice(model.length).trim() || product.title : product.title
}
export function productPurpose(product: ProductText, locale: Locale = 'zh') {
  if (locale === 'en' && productPurposeEn[product.slug]) return productPurposeEn[product.slug]
  if (/^\d+$/.test(product.slug)) return product.description
  return purposes[product.slug] || product.description.split(/[。！？]/)[0].slice(0, 30) + '。'
}
