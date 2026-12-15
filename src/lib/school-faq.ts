export type FaqEntry = { question: string; answer: string }

/**
 * D05：结构化问答与可见内容一一对应。
 * 先按问题去重（页面里同一问题只保留第一次出现），再丢弃空 Answers。
 */
export function dedupeQuestions(items: FaqEntry[]): FaqEntry[] {
  const seen = new Set<string>()
  const out: FaqEntry[] = []
  for (const item of items) {
    const question = item.question.trim()
    const answer = item.answer.trim()
    if (!question || !answer) continue
    const key = question.replace(/\s+/g, ' ').toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    out.push({ question, answer })
  }
  return out
}
