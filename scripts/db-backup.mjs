import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, statSync, unlinkSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

function connectionParts(databaseUrl) {
  const url = new URL(databaseUrl)
  if (!['postgres:', 'postgresql:'].includes(url.protocol)) throw new Error('DATABASE_URL must be a PostgreSQL URL')
  return {
    host: url.hostname,
    port: url.port || '5432',
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: decodeURIComponent(url.pathname.replace(/^\//, '')),
  }
}

function binary(name, env) {
  if (env.PG_BIN) return path.join(env.PG_BIN, process.platform === 'win32' ? `${name}.exe` : name)
  return process.platform === 'win32' ? `${name}.exe` : name
}

function run(command, args, env) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { stdio: 'inherit', windowsHide: true, env })
    child.on('error', reject)
    child.on('exit', code => code === 0 ? resolve() : reject(new Error(`${path.basename(command)} exited with ${code}`)))
  })
}

/** Writes a custom-format dump without putting the password on the command line. */
export async function backupDatabase({ env = process.env, outDir, snapshot } = {}) {
  if (!env.DATABASE_URL) throw new Error('DATABASE_URL is not set')
  const parts = connectionParts(env.DATABASE_URL)
  const dir = path.resolve(outDir || env.BACKUP_DIR || 'backups')
  mkdirSync(dir, { recursive: true })
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\..+/, '').replace('T', '-')
  const file = path.join(dir, `zhz-${stamp}.dump`)
  const childEnv = { ...env, PGPASSWORD: parts.password }
  try {
    await run(binary('pg_dump', env), ['--format=custom', ...(snapshot ? ['--snapshot', snapshot] : []), '--no-owner', '--no-privileges', '--host', parts.host, '--port', parts.port, '--username', parts.user, '--file', file, parts.database], childEnv)
  } catch (error) {
    if (existsSync(file)) unlinkSync(file)
    throw error
  }
  const size = statSync(file).size
  if (!size) {
    unlinkSync(file)
    throw new Error('pg_dump produced an empty file')
  }
  return { file, size, database: parts.database }
}

/** Restores a dump into the database named by DATABASE_URL. Requires --yes. */
export async function restoreDatabase({ env = process.env, file, confirmed } = {}) {
  if (!confirmed) throw new Error('Refusing to restore without --yes')
  if (!env.DATABASE_URL) throw new Error('DATABASE_URL is not set')
  if (!file || !existsSync(file)) throw new Error('Backup file not found')
  const parts = connectionParts(env.DATABASE_URL)
  await run(binary('pg_restore', env), ['--clean', '--if-exists', '--no-owner', '--no-privileges', '--host', parts.host, '--port', parts.port, '--username', parts.user, '--dbname', parts.database, file], { ...env, PGPASSWORD: parts.password })
  return { database: parts.database, file }
}

const isCli = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
if (isCli) {
  const args = process.argv.slice(2)
  const fileArg = args.find(arg => arg.startsWith('--file='))?.slice(7)
  const outArg = args.find(arg => arg.startsWith('--out='))?.slice(6)
  try {
    if (args.includes('--restore')) {
      const result = await restoreDatabase({ file: fileArg, confirmed: args.includes('--yes') })
      console.log(`Restored ${result.file} into database ${result.database}.`)
    } else {
      const result = await backupDatabase({ outDir: outArg })
      console.log(`Backup written to ${result.file} (${result.size} bytes, database ${result.database}).`)
    }
  } catch (error) {
    console.error(error instanceof Error ? error.message : 'Backup failed')
    process.exitCode = 1
  }
}
