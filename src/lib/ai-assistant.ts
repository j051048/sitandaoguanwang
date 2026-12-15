export type AiConfig = {
  enabled: boolean
  missing: string[]
  baseUrl?: string
  model?: string
  apiKey?: string
}

/**
 * The assistant stays off unless an owner explicitly approves the model, data
 * scope and configuration. Missing configuration is reported by name, never
 * by value, so this can be shown in the admin without leaking a key.
 */
export function aiConfig(env = process.env): AiConfig {
  const missing: string[] = []
  if (env.AI_ASSISTANT_ENABLED !== 'true') missing.push('AI_ASSISTANT_ENABLED=true')
  if (env.AI_DATA_POLICY_APPROVED !== 'true') missing.push('AI_DATA_POLICY_APPROVED=true（确认可发送的数据范围）')
  if (!env.AI_MODEL_BASE_URL) missing.push('AI_MODEL_BASE_URL')
  if (!env.AI_MODEL_API_KEY) missing.push('AI_MODEL_API_KEY')
  if (!env.AI_MODEL_NAME) missing.push('AI_MODEL_NAME')
  return {
    enabled: missing.length === 0,
    missing,
    baseUrl: env.AI_MODEL_BASE_URL,
    model: env.AI_MODEL_NAME,
    apiKey: env.AI_MODEL_API_KEY,
  }
}

export type AiDraft = { title: string; description: string; body: string }

export async function generateAiDraft(input: { prompt: string; category: string; context: string[] }, config: AiConfig): Promise<AiDraft> {
  if (!config.enabled || !config.baseUrl || !config.model || !config.apiKey) throw new Error('AI assistant is not configured')
  const system = [
    '你是厦门斯坦道科学仪器股份有限公司官网的内容助理。',
    '只根据提供的公开/内部资料写作，不补充未经证实的型号、参数、资质、客户或案例。',
    '输出一个 JSON 对象，仅含 title、description、body 三个字符串字段；body 用纯文本分段，不要 Markdown 标题。',
    '内容先作为草稿提交人工审核，不得声称已经发布。',
  ].join('\n')
  const user = [
    `栏目：${input.category}`,
    `写作要求：${input.prompt}`,
    input.context.length ? `可参考资料（不含保密资料）：\n${input.context.map((item, index) => `${index + 1}. ${item}`).join('\n')}` : '没有可参考资料，请明确提示需要人工补充依据。',
  ].join('\n\n')
  const response = await fetch(new URL('/chat/completions', config.baseUrl), {
    method: 'POST',
    headers: { Authorization: `Bearer ${config.apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: config.model,
      temperature: 0.3,
      max_tokens: 900,
      messages: [{ role: 'system', content: system }, { role: 'user', content: user }],
      response_format: { type: 'json_object' },
    }),
    signal: AbortSignal.timeout(45_000),
  })
  if (!response.ok) throw new Error(`model_http_${response.status}`)
  const data = await response.json() as { choices?: Array<{ message?: { content?: string } }> }
  const raw = data.choices?.[0]?.message?.content
  if (!raw) throw new Error('model_empty')
  let parsed: Partial<AiDraft>
  try { parsed = JSON.parse(raw) as Partial<AiDraft> } catch { parsed = { body: raw } }
  const title = String(parsed.title || '').trim().slice(0, 120)
  const description = String(parsed.description || '').trim().slice(0, 300)
  const body = String(parsed.body || '').trim().slice(0, 6000)
  if (!title || !body) throw new Error('model_shape')
  return { title, description: description || body.slice(0, 160), body }
}
