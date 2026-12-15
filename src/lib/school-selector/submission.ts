import { createHash } from 'node:crypto'
import { canonicalInput, type Attachment } from './input'
import { brief, evaluate, type Snapshot } from './rules'

export function selectorDigest(a?: Attachment) {
  if (!a) return ''
  return createHash('sha256')
    .update(JSON.stringify([a.source, canonicalInput(a.input), a.revision]))
    .digest('hex')
}

export function reviewAttachment(a: Attachment, snapshot: Snapshot) {
  const result = evaluate(a.input, snapshot)
  if (a.revision !== result.revision) return null
  return {
    selectorBrief: '入口 · ' + a.source + '\n' + brief(a.input, result, 0),
    selectorDigest: selectorDigest(a),
  }
}
