import { z } from 'zod'
import { inquiryModeNeedsName, inquiryModes, normalizeInquiryMode, type InquiryMode } from './inquiry-modes'

export * from './inquiry-modes'

const contact = z.string().trim().min(5, '请填写有效手机号、座机或邮箱').max(100, '联系方式过长，请精简到 100 字以内').refine(v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || /^[+\d][\d\s()-]{5,30}$/.test(v), '请填写有效手机号、座机或邮箱')

export const inquiryModeLabels: Record<InquiryMode, string> = {
  general: '一般咨询', demo: '预约演示', quote: '获取报价', device: '已有设备接入', plan: '场景方案',
}
export const inquirySchema = z.object({
  requestId: z.uuid('请求编号无效，请刷新页面后重试'),
  name: z.string().trim().max(60, '姓名过长，请精简到 60 字以内').default(''),
  contact,
  organization: z.string().trim().max(120, '单位名称过长，请精简到 120 字以内').default(''),
  intent: z.enum(['solution', 'product', 'support']).default('solution'),
  mode: z.preprocess(value => normalizeInquiryMode(value), z.enum(inquiryModes)).default('general'),
  subject: z.string().trim().max(200, '咨询主题过长，请精简到 200 字以内').default(''),
  scenario: z.string().trim().max(200, '场景说明过长，请精简到 200 字以内').default(''),
  deviceNote: z.string().trim().max(500, '设备情况过长，请精简到 500 字以内').default(''),
  message: z.string().trim().max(3000, '需求说明过长，请精简到 3000 字以内').default(''),
  sourcePage: z.string().max(500, '来源页面地址过长').default('/contact'),
  // An unchecked box must not short-circuit the mode-dependent field errors below.
  consent: z.boolean().refine(value => value === true, '请先阅读并同意隐私声明。'), website: z.string().max(0, '提交内容无效').default(''),
}).superRefine((value, ctx) => {
  if (inquiryModeNeedsName(value.mode) && !value.name) {
    ctx.addIssue({ code: 'custom', path: ['name'], message: '请填写您的姓名。' })
  }
  // 明确入口不再强凑 10 个字；只有通用咨询保留原来的需求说明长度要求。
  if (value.mode === 'general' && value.message.length < 10) {
    ctx.addIssue({ code: 'custom', path: ['message'], message: '请至少填写10个字的需求说明' })
  }
  if (value.mode === 'quote' && !value.subject && value.message.length < 10) {
    ctx.addIssue({ code: 'custom', path: ['subject'], message: '请填写要报价的产品或配置，或在补充说明里写清需求。' })
  }
  if (value.mode === 'device' && !value.deviceNote) {
    ctx.addIssue({ code: 'custom', path: ['deviceNote'], message: '请简单描述设备或平台现状；不清楚型号可写“不清楚型号”。' })
  }
  if (value.mode === 'plan' && !value.scenario) {
    ctx.addIssue({ code: 'custom', path: ['scenario'], message: '请选择或填写一个使用场景。' })
  }
})
export type InquiryInput = z.infer<typeof inquirySchema>

const scenarioLabels: Record<string, string> = {
  school: '学校或幼儿园食堂',
  'primary-secondary': '中小学食堂',
  university: '高校食堂',
  'central-kitchen': '中央厨房',
  regulator: '监管部门',
  other: '其他场景',
}

export function scenarioText(raw?: string | null): string {
  return raw && Object.prototype.hasOwnProperty.call(scenarioLabels, raw) ? scenarioLabels[raw] : raw || ''
}

/** 系统摘要：只复述客户填写的对象/场景，不冒充客户原话，也不补造信息。 */
export function inquirySummary(input: Pick<InquiryInput, 'mode' | 'subject' | 'scenario' | 'deviceNote'>): string {
  const parts = [inquiryModeLabels[input.mode]]
  if (input.subject) parts.push(`对象：${input.subject}`)
  if (input.scenario) parts.push(`场景：${scenarioText(input.scenario)}`)
  if (input.deviceNote) parts.push(`设备情况：${input.deviceNote}`)
  return parts.join('；').slice(0, 500)
}

/** 生成标准 UUID v4：在非安全上下文（如局域网 HTTP 联调）缺少 crypto.randomUUID 时自动回退。 */
