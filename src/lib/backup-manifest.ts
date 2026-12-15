import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import path from 'node:path'

export type MediaEntry = { path: string; bytes: number; sha256: string }
export type MediaTree = { dir: string; files: MediaEntry[]; bytes: number; sha256: string }

export type BackupManifest = {
  format: 'zhz-bundle-1'
  createdAt: string
  database: { file: string; bytes: number; sha256: string; database: string; consistency: string }
  media: { public: MediaTree; originals: MediaTree }
  migration: { latest: string | null; applied: number }
  counts: Record<string, number>
  notes: string[]
}

export function sha256(data: Buffer | string) {
  return createHash('sha256').update(data).digest('hex')
}

/** 目录树摘要：逐文件 sha256 + 合并摘要；目录不存在时返回空树（旧站点可能还没有上传过图片）。 */
export function treeDigest(root: string, dir: string): MediaTree {
  let rootStat
  try {
    rootStat = statSync(root)
  } catch {
    return { dir, files: [], bytes: 0, sha256: sha256('') }
  }
  if (!rootStat.isDirectory()) throw new Error('媒体目录不是一个目录：' + dir)
  const files: MediaEntry[] = []
  const stack: string[] = ['']
  while (stack.length) {
    const relative = stack.pop() as string
    for (const item of readdirSync(path.join(root, relative))) {
      const next = relative ? path.join(relative, item) : item
      const info = statSync(path.join(root, next))
      if (info.isDirectory()) stack.push(next)
      else if (info.isFile()) {
        files.push({
          path: next.split(path.sep).join('/'),
          bytes: info.size,
          sha256: sha256(readFileSync(path.join(root, next))),
        })
      }
    }
  }
  files.sort((a, b) => a.path.localeCompare(b.path))
  return {
    dir,
    files,
    bytes: files.reduce((total, file) => total + file.bytes, 0),
    sha256: sha256(files.map(file => `${file.path}:${file.sha256}`).join('\n')),
  }
}

/** 恢复后的逐项校验：缺文件、大小或校验值不符都算失败，返回可读的问题列表。 */
export function verifyTree(tree: MediaTree, root: string): string[] {
  const problems: string[] = []
  const restored = treeDigest(root, tree.dir)
  const seen = new Map(restored.files.map(file => [file.path, file]))
  for (const expected of tree.files) {
    const actual = seen.get(expected.path)
    if (!actual) problems.push(`缺少文件：${tree.dir}/${expected.path}`)
    else if (actual.bytes !== expected.bytes) problems.push(`大小不符：${tree.dir}/${expected.path}`)
    else if (actual.sha256 !== expected.sha256) problems.push(`校验值不符：${tree.dir}/${expected.path}`)
    seen.delete(expected.path)
  }
  for (const extra of seen.keys()) problems.push(`多出文件：${tree.dir}/${extra}`)
  if (restored.files.length === tree.files.length && restored.sha256 !== tree.sha256) problems.push(`目录摘要不符：${tree.dir}`)
  return problems
}

export type RestoreReport = {
  database: string
  counts: Record<string, number>
  compared: Record<string, { expected: number; actual: number; ok: boolean }>
  mediaProblems: string[]
  migration: { latest: string | null; applied: number }
  quarantinedNotifications: number
}

export function compareCounts(expected: Record<string, number>, actual: Record<string, number>) {
  const compared: RestoreReport['compared'] = {}
  for (const [table, count] of Object.entries(expected)) {
    compared[table] = { expected: count, actual: actual[table] ?? 0, ok: actual[table] === count }
  }
  return compared
}
