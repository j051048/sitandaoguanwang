import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { randomBytes, createHash } from 'node:crypto'
import { spawn } from 'node:child_process'
import net from 'node:net'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import EmbeddedPostgres from 'embedded-postgres'
import { WindowsPostgres } from './windows-postgres.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
process.chdir(root)
mkdirSync('.local', { recursive: true })
async function available(start) {
  for (let port = start; port < start + 50; port++) {
    if (await new Promise(resolve => { const s = net.createServer(); s.once('error', () => resolve(false)); s.listen(port, '127.0.0.1', () => s.close(() => resolve(true))) })) return port
  }
  throw new Error('No free local port')
}
let local
if (!existsSync('.local/settings.json')) {
  local = { dbPort: await available(55439), webPort: await available(3399), password: randomBytes(24).toString('hex'), adminPassword: randomBytes(15).toString('base64url') }
  writeFileSync('.local/settings.json', JSON.stringify(local, null, 2))
} else local = JSON.parse(readFileSync('.local/settings.json', 'utf8'))
if (!existsSync('.env.local')) {
  writeFileSync('.env.local', `DATABASE_URL=postgresql://postgres:${local.password}@127.0.0.1:${local.dbPort}/zhz_website\nPAYLOAD_SECRET=${randomBytes(32).toString('hex')}\nNEXT_PUBLIC_SITE_URL=http://localhost:${local.webPort}\nSITE_INDEXABLE=false\nSEED_ADMIN_EMAIL=admin@zhz.local\nSEED_ADMIN_PASSWORD=${local.adminPassword}\n`)
  writeFileSync('LOCAL_ACCESS.txt', `Local preview: http://localhost:${local.webPort}\nCMS: http://localhost:${local.webPort}/admin\nEmail: admin@zhz.local\nPassword: ${local.adminPassword}\n\nLocal credentials only. Never commit this file or .env.local.\n`)
}
process.loadEnvFile('.env.local')
const databaseDir = process.platform === 'win32' ? path.join(process.env.LOCALAPPDATA, 'zhz-website', createHash('sha256').update(root).digest('hex').slice(0, 12), 'postgres') : path.join(root, '.local', 'postgres')
const Database = process.platform === 'win32' ? WindowsPostgres : EmbeddedPostgres
const db = new Database({ databaseDir, user: 'postgres', password: local.password, port: local.dbPort, persistent: true, authMethod: 'scram-sha-256', initdbFlags: ['--locale=C', '--encoding=UTF8'], postgresFlags: ['-h', '127.0.0.1'], onLog: m => console.log(m), onError: m => console.error(m) })
const dbURL = new URL(process.env.DATABASE_URL)
const useEmbedded = dbURL.port === String(local.dbPort) && ['127.0.0.1', 'localhost'].includes(dbURL.hostname)
if (useEmbedded) {
  if (!existsSync(path.join(databaseDir, 'PG_VERSION'))) await db.initialise()
  await db.start()
  const client = db.getPgClient()
  await client.connect()
  const result = await client.query("SELECT 1 FROM pg_database WHERE datname='zhz_website'")
  await client.end()
  if (!result.rowCount) await db.createDatabase('zhz_website')
}
const run = (args) => new Promise((resolve, reject) => { const child = spawn(process.execPath, args, { cwd: root, env: process.env, stdio: 'inherit', windowsHide: true }); child.on('exit', code => code === 0 ? resolve() : reject(new Error(`Process exited ${code}`))) })
let web
let stopping = false
async function stop() { if (stopping) return; stopping = true; web?.kill(); if (useEmbedded) await db.stop(); process.exit(0) }
process.on('SIGINT', stop)
process.on('SIGTERM', stop)
try {
  await run(['--import', 'tsx', 'scripts/seed.ts'])
  web = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'dev', '--webpack', '--hostname', '127.0.0.1', '--port', String(local.webPort)], { cwd: root, env: process.env, stdio: 'inherit', windowsHide: true })
  console.log(`Preview: http://localhost:${local.webPort} | Admin credentials: LOCAL_ACCESS.txt`)
  web.on('exit', stop)
} catch (error) { console.error(error); await stop() }
