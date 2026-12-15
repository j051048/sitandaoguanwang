/**
 * A06：加密备份 + 联合恢复（数据库 + 媒体原件 + 公开文件）。
 *
 *   npm run backup:bundle -- create --out=backups
 *   npm run backup:bundle -- inspect --file=backups/zhz-bundle-...zhzbak
 *   npm run backup:bundle -- restore --file=... --target-database-url=... --media-dir=... --originals-dir=... --yes
 *   npm run backup:bundle -- prune --out=backups --keep=5
 *
 * 口令只从环境变量 BACKUP_PASSPHRASE 或 --passphrase-file 读取，不写进备份文件、不打印。
 */
import { spawn } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import pg from 'pg'
import { decryptBackup, encryptBackup } from '../src/lib/backup-crypto'
import { compareCounts, sha256, treeDigest, verifyTree, type BackupManifest, type RestoreReport } from '../src/lib/backup-manifest'
import { backupDatabase } from './db-backup.mjs'

const BUNDLE = /^zhz-bundle-\d{8}-\d{6}\.zhzbak$/

function arg(name: string) {
  const hit = process.argv.find(item => item.startsWith(`--${name}=`))
  return hit ? hit.slice(name.length + 3) : undefined
}
function flag(name: string) {
  return process.argv.includes(`--${name}`)
}
function passphrase() {
  const file = arg('passphrase-file')
  if (file) return readFileSync(path.resolve(file), 'utf8').trim()
  return (process.env.BACKUP_PASSPHRASE || '').trim()
}
function workDir(prefix: string) {
  const root = path.join(process.cwd(), '.local')
  mkdirSync(root, { recursive: true })
  return mkdtempSync(path.join(root, prefix))
}
function stamp() {
  return new Date().toISOString().replace(/[-:]/g, '').replace(/\..+/, '').replace('T', '-')
}
function pgBin(env = process.env) {
  if (env.PG_BIN) return env.PG_BIN
  const local = path.resolve('.local/postgres/native/bin')
  if (existsSync(local)) return local
  const embedded = path.resolve('node_modules/@embedded-postgres/windows-x64/native/bin')
  if (existsSync(path.join(embedded, process.platform === 'win32' ? 'pg_dump.exe' : 'pg_dump'))) return embedded
  const localPg = path.resolve('.local/pg18/pgsql/bin')
  if (existsSync(path.join(localPg, process.platform === 'win32' ? 'pg_dump.exe' : 'pg_dump'))) return localPg
  return ''
}
function run(command: string, args: string[], env = process.env) {
  return new Promise<void>((resolve, reject) => {
    const child = spawn(command, args, { stdio: 'inherit', windowsHide: true, env })
    child.on('error', reject)
    child.on('exit', code => (code === 0 ? resolve() : reject(new Error(`${path.basename(command)} exited with ${code}`))))
  })
}
function parseUrl(value: string) {
  const url = new URL(value)
  if (!['postgres:', 'postgresql:'].includes(url.protocol)) throw new Error('数据库地址必须是 PostgreSQL 连接串')
  return url
}
async function counts(connectionString: string, shared?: pg.Client) {
  const client = shared ?? new pg.Client({ connectionString })
  if (!shared) await client.connect()
  try {
    const result: Record<string, number> = {}
    const tables = await client.query("SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename")
    for (const { tablename: table } of tables.rows) {
      const count = await client.query('SELECT count(*)::int AS total FROM public."' + table.replaceAll('"', '""') + '"')
      result[table] = Number(count.rows[0].total)
    }
    const migration = await client.query('SELECT name FROM payload_migrations ORDER BY id DESC LIMIT 1').catch(() => null)
    const applied = await client.query('SELECT count(*)::int AS total FROM payload_migrations').catch(() => null)
    return {
      counts: result,
      migration: {
        latest: migration?.rows?.[0]?.name ?? null,
        applied: applied ? Number(applied.rows[0].total) : 0,
      },
    }
  } finally {
    if (!shared) await client.end()
  }
}
function copyTree(source: string, target: string) {
  if (!existsSync(source)) {
    mkdirSync(target, { recursive: true })
    return
  }
  mkdirSync(path.dirname(target), { recursive: true })
  cpSync(source, target, { recursive: true })
}

async function create() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not set')
  const secret = passphrase()
  if (!secret) throw new Error('缺少备份口令：请设置 BACKUP_PASSPHRASE 或 --passphrase-file（至少 12 个字符）')
  const outDir = path.resolve(arg('out') || process.env.BACKUP_DIR || 'backups')
  mkdirSync(outDir, { recursive: true })
  const client = new pg.Client({ connectionString: process.env.DATABASE_URL })
  await client.connect()
  const work = workDir('backup-work-')
  try {
    await client.query('BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY')
    const { snapshot, started } = (await client.query('SELECT pg_export_snapshot() AS snapshot, now() AS started')).rows[0]
    mkdirSync(path.join(work, 'stage'))
    const stage = path.join(work, 'stage')
    const bin = pgBin()
    const backup = backupDatabase as (input: { snapshot?: string; env?: NodeJS.ProcessEnv; outDir?: string }) => Promise<{ file: string; size: number; database: string }>
    const dump = await backup({ snapshot, env: { ...process.env, PG_BIN: bin || process.env.PG_BIN }, outDir: stage })
    const dbFile = path.join(stage, 'db.dump')
    renameSync(dump.file, dbFile)
    const dbBytes = statSync(dbFile).size
    const dbHash = sha256(readFileSync(dbFile))
    const publicDir = path.resolve(arg('media-dir') || 'media')
    const originalsDir = path.resolve(arg('originals-dir') || process.env.MEDIA_ORIGINALS_DIR || '.local/media-originals')
    copyTree(publicDir, path.join(stage, 'media'))
    copyTree(originalsDir, path.join(stage, 'originals'))
    const db = await counts(process.env.DATABASE_URL, client)
    const rows = await client.query('SELECT filename, sizes_card_filename, original_path, original_sha256 FROM media')
    await client.query('COMMIT')
    const manifest: BackupManifest = {
      format: 'zhz-bundle-1',
      createdAt: started.toISOString(),
      database: { file: 'db.dump', bytes: dbBytes, sha256: dbHash, database: path.basename(dump.database), consistency: 'pg_dump 单事务快照；媒体目录在导出后立即打包，清单记录当时的文件摘要' },
      media: {
        public: treeDigest(path.join(stage, 'media'), 'media'),
        originals: treeDigest(path.join(stage, 'originals'), 'originals'),
      },
      migration: db.migration,
      counts: db.counts,
      notes: ['媒体原件只在此加密包内，不进入公开目录', '恢复后默认冻结待发通知，避免旧提醒在恢复环境里外发'],
    }
    const files = new Set(manifest.media.public.files.map(f => f.path))
    const originals = new Map(manifest.media.originals.files.map(f => [f.path, f.sha256]))
    for (const row of rows.rows) {
      for (const name of [row.filename, row.sizes_card_filename]) {
        if (name && !files.has(name)) throw new Error('媒体文件缺失，取消备份：' + name)
      }
      if (row.original_path && (!originals.has(row.original_path) || originals.get(row.original_path) !== row.original_sha256)) throw new Error('存档原件缺失或校验失败')
    }
    writeFileSync(path.join(stage, 'manifest.json'), JSON.stringify(manifest, null, 2))
    const tar = path.join(work, 'bundle.tar')
    await run('tar', ['-cf', tar, '-C', stage, '.'])
    const tarData = readFileSync(tar)
    const encrypted = encryptBackup(tarData, secret)
    const bundleFile = path.join(outDir, `zhz-bundle-${stamp()}.zhzbak`)
    writeFileSync(bundleFile, encrypted, { flag: 'wx', mode: 0o600 })
    const sidecar = {
      bundle: path.basename(bundleFile),
      bytes: encrypted.length,
      sha256: sha256(encrypted),
      createdAt: manifest.createdAt,
      database: manifest.database.sha256,
      media: { public: manifest.media.public.sha256, originals: manifest.media.originals.sha256 },
      counts: manifest.counts,
      migration: manifest.migration,
      key: '口令不在本文件或备份包里；请把口令单独保存（如密钥管理器）',
    }
    writeFileSync(bundleFile + '.json', JSON.stringify(sidecar, null, 2))
    console.log(JSON.stringify({ ok: true, bundle: bundleFile, sidecar: bundleFile + '.json', sidecarSummary: sidecar }, null, 2))
  } finally {
    await client.end()
    rmSync(work, { recursive: true, force: true })
  }
}

async function inspect() {
  const file = arg('file')
  if (!file || !existsSync(file)) throw new Error('找不到备份文件：--file=...')
  const encrypted = readFileSync(file)
  const tarData = decryptBackup(encrypted, passphrase())
  const work = workDir('backup-inspect-')
  try {
    const tar = path.join(work, 'bundle.tar')
    writeFileSync(tar, tarData)
    mkdirSync(path.join(work, 'stage'))
    await run('tar', ['-xf', tar, '-C', path.join(work, 'stage')])
    const manifest = JSON.parse(readFileSync(path.join(work, 'stage', 'manifest.json'), 'utf8')) as BackupManifest
    console.log(JSON.stringify({ ok: true, manifest, decrypted: true, files: readdirSync(path.join(work, 'stage')) }, null, 2))
  } finally {
    rmSync(work, { recursive: true, force: true })
  }
}

async function restore() {
  if (!flag('yes')) throw new Error('恢复会覆盖目标库，必须显式加 --yes')
  const file = arg('file')
  if (!file || !existsSync(file)) throw new Error('找不到备份文件：--file=...')
  const target = arg('target-database-url') || arg('target-db')
  if (!target) throw new Error('缺少 --target-database-url（建议先恢复到一个全新的空库）')
  const url = parseUrl(target)
  const loopback = ['127.0.0.1', 'localhost', '::1', '[::1]'].includes(url.hostname)
  if (!loopback && !flag('allow-remote')) throw new Error('目标库不在本机：确认是隔离环境后再加 --allow-remote')
  if (!arg('media-dir') || !arg('originals-dir')) throw new Error('请明确指定两个独立的空恢复目录')
  const mediaDir = path.resolve(arg('media-dir')!)
  const originalsDir = path.resolve(arg('originals-dir')!)
  for (const [a, b] of [[mediaDir, originalsDir], [originalsDir, mediaDir]]) {
    if (a === b || b.startsWith(a + path.sep) || (existsSync(a) && readdirSync(a).length)) throw new Error('必须使用独立空目录')
  }
  const probe = await counts(target)
  if (Object.keys(probe.counts).length) throw new Error('请使用全新空库，禁止覆盖已有表')
  const encrypted = readFileSync(file)
  const tarData = decryptBackup(encrypted, passphrase())
  const work = workDir('backup-restore-')
  try {
    const stage = path.join(work, 'stage')
    mkdirSync(stage)
    const tar = path.join(work, 'bundle.tar')
    writeFileSync(tar, tarData)
    await run('tar', ['-xf', tar, '-C', stage])
    const manifest = JSON.parse(readFileSync(path.join(stage, 'manifest.json'), 'utf8')) as BackupManifest
    if (manifest.format !== 'zhz-bundle-1') throw new Error('备份格式不认识：' + String(manifest.format))
    const dbDump = path.join(stage, manifest.database.file)
    if (sha256(readFileSync(dbDump)) !== manifest.database.sha256) throw new Error('数据库导出文件校验失败，已停止恢复')
    const mediaProblems = [...verifyTree(manifest.media.public, path.join(stage, 'media')), ...verifyTree(manifest.media.originals, path.join(stage, 'originals'))]
    if (mediaProblems.length) throw new Error('媒体文件校验失败：' + mediaProblems.join('；'))
    const bin = pgBin()
    const parts = parseUrl(target)
    await run(path.join(bin ? bin + path.sep : '', process.platform === 'win32' ? 'pg_restore.exe' : 'pg_restore'), [
      '--single-transaction', '--exit-on-error', '--no-owner', '--no-privileges',
      '--host', parts.hostname, '--port', parts.port || '5432',
      '--username', decodeURIComponent(parts.username),
      '--dbname', decodeURIComponent(parts.pathname.replace(/^\//, '')),
      dbDump,
    ], { ...process.env, PGPASSWORD: decodeURIComponent(parts.password) })
    const restored = await counts(target)
    const compared = compareCounts(manifest.counts, restored.counts)
    if (Object.values(compared).some(item => !item.ok)) throw new Error('数据库记录数与备份清单不一致：' + JSON.stringify(compared))
    copyTree(path.join(stage, 'media'), mediaDir)
    copyTree(path.join(stage, 'originals'), originalsDir)
    const restoredMedia = verifyTree(manifest.media.public, path.resolve(mediaDir))
    const restoredOriginals = verifyTree(manifest.media.originals, path.resolve(originalsDir))
    if ([...restoredMedia, ...restoredOriginals].length) throw new Error('复制到目标目录后的媒体验证失败')
    let quarantined = 0
    if (!flag('no-quarantine')) {
      const client = new pg.Client({ connectionString: target })
      await client.connect()
      try {
        const result = await client.query("UPDATE inquiries SET notification_next_attempt_at = now() + interval '3650 days' WHERE notification_status IN ('pending','failed')")
        quarantined = result.rowCount ?? 0
      } finally {
        await client.end()
      }
    }
    const report: RestoreReport = {
      database: decodeURIComponent(parts.pathname.replace(/^\//, '')),
      counts: restored.counts,
      compared,
      mediaProblems: [],
      migration: restored.migration,
      quarantinedNotifications: quarantined,
    }
    console.log(JSON.stringify({ ok: true, restoredFrom: path.basename(file), manifestCreatedAt: manifest.createdAt, report, nextSteps: ['恢复后先核对 /admin 登录与公开页面', '确认 INQUIRY_WEBHOOK_URL 为空再启动定时任务', '核对完再清理临时库'] }, null, 2))
  } finally {
    rmSync(work, { recursive: true, force: true })
  }
}

function prune() {
  const outDir = path.resolve(arg('out') || 'backups')
  const keep = Number(arg('keep') || 5)
  if (!Number.isSafeInteger(keep) || keep < 1) throw new Error('至少保留一份备份')
  if (!existsSync(outDir)) return
  const bundles = readdirSync(outDir).filter(name => BUNDLE.test(name)).sort().reverse()
  const removed: string[] = []
  for (const name of bundles.slice(keep)) {
    rmSync(path.join(outDir, name), { force: true })
    rmSync(path.join(outDir, name + '.json'), { force: true })
    removed.push(name)
  }
  console.log(JSON.stringify({ ok: true, kept: bundles.slice(0, keep), removed }, null, 2))
}

const mode = process.argv[2]
try {
  if (mode === 'create') await create()
  else if (mode === 'inspect') await inspect()
  else if (mode === 'restore') await restore()
  else if (mode === 'prune') prune()
  else {
    console.log('用法：tsx scripts/backup-bundle.ts create|inspect|restore|prune [--out=...] [--file=...] [--target-database-url=...] [--media-dir=...] [--originals-dir=...] [--yes] [--keep=5]')
    process.exitCode = 2
  }
} catch (error) {
  console.error('[backup-bundle] ' + (error instanceof Error ? error.message : 'unknown failure'))
  process.exitCode = 1
}
