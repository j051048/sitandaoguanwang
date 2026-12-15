/** 咨询入口：general 为旧版通用表单，其余为按入口收窄的表单。 */
export const inquiryModes = ['general', 'demo', 'quote', 'device', 'plan'] as const
export type InquiryMode = (typeof inquiryModes)[number]
const modeSet = new Set<string>(inquiryModes)
export function normalizeInquiryMode(value: unknown): InquiryMode {
  return typeof value === 'string' && modeSet.has(value) ? value as InquiryMode : 'general'
}
/** 这几类入口只需要称呼与联系方式，已有设备/场景方案允许先留联系方式再补充。 */
export function inquiryModeNeedsName(mode: InquiryMode): boolean {
  return mode === 'general' || mode === 'demo' || mode === 'quote'
}

export function createInquiryRequestId(): string {
  if (typeof globalThis.crypto?.randomUUID === 'function') return globalThis.crypto.randomUUID()
  const bytes = new Uint8Array(16)
  if (typeof globalThis.crypto?.getRandomValues === 'function') globalThis.crypto.getRandomValues(bytes)
  else for (let i = 0; i < 16; i++) bytes[i] = Math.floor(Math.random() * 256)
  bytes[6] = (bytes[6] & 0x0f) | 0x40
  bytes[8] = (bytes[8] & 0x3f) | 0x80
  const hex = Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}
