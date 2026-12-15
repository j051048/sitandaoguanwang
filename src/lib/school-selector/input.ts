export const selectorEnabled = process.env.NEXT_PUBLIC_SCHOOL_SELECTOR === '1'
export const selectorPath = '/solutions/school-food-safety/selector'
export const version = '1.0.0'
export const tasks = ['sample', 'test', 'stock', 'camera', 'staff', 'menu', 'patrol', 'district'] as const
export type Task = (typeof tasks)[number]
export type Condition = Exclude<Task, 'sample'> | 'cold' | 'label'
export const conditions = (goals: ReadonlyArray<Task>): Condition[] =>
  goals.flatMap<Condition>((goal) => (goal === 'sample' ? ['cold', 'label'] : [goal]))

export const answers = ['yes', 'no', 'unknown'] as const
export type Answer = (typeof answers)[number]
export const answersKeys = ['cold', 'label', 'test', 'stock', 'camera', 'staff', 'menu', 'patrol', 'district'] as const
export const selectorSources = ['direct', 'home', 'school', 'products', 'sample', 'guide'] as const
export type SelectorSource = (typeof selectorSources)[number]

/** 与 schema.ts 的 zod 校验一一对应的类型；这里不带 zod，客户端首屏不必下载校验库。 */
export type Selection = {
  role: 'school' | 'authority' | 'caterer'
  stage: 'upgrade' | 'new' | 'explore'
  scale: 'single' | 'multi' | 'unknown'
  same?: Answer
  goals: Task[]
  answers: Partial<Record<(typeof answersKeys)[number], Answer>>
}
export type Attachment = { input: Selection; revision: string; source: SelectorSource }
export type SelectionDraft = {
  role?: Selection['role']
  stage?: Selection['stage']
  scale?: Selection['scale']
  same?: Answer
  goals: Task[]
  answers: Partial<Record<(typeof answersKeys)[number], Answer>>
}

const roles: ReadonlyArray<Selection['role']> = ['school', 'authority', 'caterer']
const stages: ReadonlyArray<Selection['stage']> = ['upgrade', 'new', 'explore']
const scales: ReadonlyArray<Selection['scale']> = ['single', 'multi', 'unknown']

/** 客户端预检：结构与 schema.ts 的 refine 分支一致，最终仍由服务端 zod 把关。 */
export function validateSelection(draft: SelectionDraft): Selection | null {
  const { role, stage, scale, same } = draft
  if (!role || !roles.includes(role)) return null
  if (!stage || !stages.includes(stage)) return null
  if (!scale || !scales.includes(scale)) return null
  if ((scale === 'multi') !== Boolean(same)) return null
  const goals = draft.goals.filter((goal): goal is Task => tasks.includes(goal))
  if (!goals.length || goals.length > 3 || new Set(goals).size !== goals.length) return null
  const keys = conditions(goals)
  if (Object.keys(draft.answers).length !== keys.length) return null
  if (!keys.every((key) => Boolean(draft.answers[key]) && answers.includes(draft.answers[key] as Answer))) return null
  if (same && !answers.includes(same)) return null
  return { role, stage, scale, ...(same ? { same } : {}), goals, answers: draft.answers }
}

export function validateAttachment(value: unknown): Attachment | null {
  if (!value || typeof value !== 'object') return null
  const candidate = value as { input?: unknown; revision?: unknown; source?: unknown }
  if (typeof candidate.revision !== 'string' || !candidate.revision.length || candidate.revision.length > 1024) return null
  if (typeof candidate.source !== 'string' || !selectorSources.includes(candidate.source as SelectorSource)) return null
  if (!candidate.input || typeof candidate.input !== 'object') return null
  const input = validateSelection(candidate.input as SelectionDraft)
  return input ? { input, revision: candidate.revision, source: candidate.source as SelectorSource } : null
}

export function canonicalInput(input: Selection) {
  return [
    input.role,
    input.stage,
    input.scale,
    input.same || '',
    input.goals,
    conditions(input.goals).map((k) => input.answers[k]),
  ]
}
