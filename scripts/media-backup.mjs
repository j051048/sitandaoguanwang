#!/usr/bin/env node
/**
 * A03 媒体备份：把上传目录打包为 tar.gz，写 sha256，并按保留天数清理旧包。
 *
 * 用法：
 *   node scripts/media-backup.mjs --dir=public/media --out=backups
 *   BACKUP_KEEP_DAYS=14 node scripts/media-backup.mjs
 *
 * 恢复：
 *   tar -xzf backups/zhz-media-<stamp>.tar.gz -C <站点根目录>
 *
 * 说明：默认目录是本地开发的上传目录；生产使用对象存储时，
 *      请把 --dir 指向同步下来的媒体目录，或改用对象存储快照，二者都要做恢复演练。
 */
import { createHash } from 'node:crypto'
import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs'
import { spawn } from 'node:child_process'
import path from 'node:path'

const args = new Map(process.argv.slice(2).map(arg => {
  const [key, ...rest] = arg.replace(/^--/, '').split('=')
  return [key, rest.length ? rest.join('=') : true]
}))
const dir = path.resolve(String(args.get('dir') || process.env.MEDIA_DIR || 'public/media'))
const outDir = path.resolve(String(args.get('out') || process.env.BACKUP_DIR || 'backups'))
const keepDays = Number(args.get('keep') || process.env.BACKUP_KEEP_DAYS || 30)

if (!existsSync(dir)) {
  console.error(`媒体目录不存在：${dir}`)
  process.exit(1)
}
mkdirSync(outDir, { recursive: true })
const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\..+/, '').replace('T', '-')
const archive = path.join(outDir, `zhz-media-${stamp}.tar.gz`)
const checksumFile = `${archive}.sha256`

function run(command, commandArgs) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, commandArgs, { stdio: 'inherit', windowsHide: true })
    child.on('error', reject)
    child.on('exit', code => code === 0 ? resolve() : reject(new Error(`${command} exited with ${code}`)))
  })
}

await run('tar', ['-czf', archive, '-C', path.dirname(dir), path.basename(dir)])
const size = statSync(archive).size
if (!size) {
  rmSync(archive, { force: true })
  throw new Error('归档文件为空，已删除')
}
const digest = createHash('sha256').update(readFileSync(archive)).digest('hex')
appendFileSync(checksumFile, `${digest}  ${path.basename(archive)}\n`)

const cutoff = Date.now() - keepDays * 86400000
let pruned = 0
for (const name of readdirSync(outDir)) {
  const match = /^zhz-media-(\d{8})-(\d{6})\.tar\.gz$/.exec(name)
  if (!match) continue
  const file = path.join(outDir, name)
  const date = new Date(`${match[1].slice(0, 4)}-${match[1].slice(4, 6)}-${match[1].slice(6, 8)}T${match[2].slice(0, 2)}:${match[2].slice(2, 4)}:${match[2].slice(4, 6)}Z`)
  if (date.getTime() < cutoff) {
    rmSync(file, { force: true })
    rmSync(`${file}.sha256`, { force: true })
    pruned += 1
  }
}

console.log(`媒体备份：${archive}（${size} bytes，sha256 ${digest.slice(0, 16)}…，保留 ${keepDays} 天，清理 ${pruned} 个旧包）`)
