import { z } from 'zod'
import { conditions, tasks, type Answer } from './input'

/** 选型请求的权威校验在服务端；客户端只用 input.ts 里的纯函数预检。 */
export const selectionSchema = z
  .object({
    role: z.enum(['school', 'authority', 'caterer']),
    stage: z.enum(['upgrade', 'new', 'explore']),
    scale: z.enum(['single', 'multi', 'unknown']),
    same: z.enum(['yes', 'no', 'unknown'] satisfies [Answer, ...Answer[]]).optional(),
    goals: z.array(z.enum(tasks)).min(1).max(3),
    answers: z.partialRecord(
      z.enum(['cold', 'label', 'test', 'stock', 'camera', 'staff', 'menu', 'patrol', 'district']),
      z.enum(['yes', 'no', 'unknown'] satisfies [Answer, ...Answer[]]),
    ),
  })
  .strict()
  .refine((v) => {
    const keys = conditions([...v.goals])
    return (
      (v.scale === 'multi') === !!v.same &&
      new Set(v.goals).size === v.goals.length &&
      Object.keys(v.answers).length === keys.length &&
      keys.every((k) => !!v.answers[k])
    )
  })

export const attachmentSchema = z
  .object({
    input: selectionSchema,
    revision: z.string().min(1).max(1024),
    source: z.enum(['direct', 'home', 'school', 'products', 'sample', 'guide']),
  })
  .strict()
