/**
 * C04：结构化运行日志与告警去重。
 * 只写事件名、版本、路由模板与计数，不写请求体、SQL、联系方式或令牌。
 */
export type LogLevel = 'info' | 'warn' | 'error'

const SENSITIVE_KEY = /(body|message|contact|email|phone|token|secret|password|sql|query|url|cookie|authorization)/i

export function sanitizeFields(fields: Record<string, unknown> = {}): Record<string, unknown> {
  const clean: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(fields)) {
    if (SENSITIVE_KEY.test(key)) continue
    if (typeof value === 'number' || typeof value === 'boolean') clean[key] = value
    else if (typeof value === 'string' && /^[a-z][a-z0-9_./-]*$/i.test(value) && !/\d{7}/.test(value)) {
      clean[key] = value.length > 200 ? value.slice(0, 200) + '…' : value
    }
  }
  return clean
}

export function logEvent(level: LogLevel, event: string, fields: Record<string, unknown> = {}, now = new Date()) {
  const line = JSON.stringify({ level, event, time: now.toISOString(), ...sanitizeFields(fields) })
  if (level === 'error') console.error(line)
  else if (level === 'warn') console.warn(line)
  else console.log(line)
  return line
}

const lastAlerts = new Map<string, number>()

export type AlertSink = (level: LogLevel, event: string, fields: Record<string, unknown>) => void

/**
 * 同类告警在冷却窗口内只报一次；恢复时显式补一条 recovered。
 * 返回是否真的发出了告警，便于测试与调用方计数。
 */
export function alertOnce(key: string, options: { cooldownMs?: number; level?: LogLevel; event: string; fields?: Record<string, unknown>; sink?: AlertSink; now?: number }): boolean {
  const now = options.now ?? Date.now()
  const cooldown = options.cooldownMs ?? 30 * 60 * 1000
  const last = lastAlerts.get(key)
  if (last !== undefined && now - last < cooldown) return false
  lastAlerts.set(key, now)
  const sink = options.sink ?? logEvent
  sink(options.level ?? 'warn', options.event, options.fields ?? {})
  return true
}

export function logRecovered(key: string, event: string, fields: Record<string, unknown> = {}, sink: AlertSink = logEvent) {
  if (!lastAlerts.has(key)) return false
  lastAlerts.delete(key)
  sink('info', event, fields)
  return true
}

export function resetAlerts() {
  lastAlerts.clear()
}
