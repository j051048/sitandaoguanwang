import { createRequire } from 'node:module'
import { spawn } from 'node:child_process'
import { Pool } from 'pg'
import { checkCmsSchema } from './check-cms-schema.mjs'

// Use the installed Next version's own environment precedence.
const require = createRequire(import.meta.url)
const { loadEnvConfig } = require(require.resolve('@next/env', { paths: [require.resolve('next/package.json')] }))
loadEnvConfig(process.cwd(), false)
process.env.NODE_ENV = 'production'

// 生产构建必须显式配置公开站点地址与索引开关。少传一个变量就会让正式站
// 变成 localhost canonical 或全站 noindex；本地预览/审计可显式放行。
const allowNonPublicBuild = process.env.ALLOW_NON_PUBLIC_BUILD === 'true'
if (!allowNonPublicBuild) {
  const publicSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim()
  if (!publicSiteUrl || !/^https:\/\//.test(publicSiteUrl) || /(^|\/\/)(localhost|127\.0\.0\.1)/.test(publicSiteUrl)) {
    console.error('Build stopped: NEXT_PUBLIC_SITE_URL must be a public https URL for a production build. Set ALLOW_NON_PUBLIC_BUILD=true only for a local preview.')
    process.exitCode = 1
  }
  if (process.env.SITE_INDEXABLE !== 'true') {
    console.error('Build stopped: SITE_INDEXABLE must be true for a production build. Set ALLOW_NON_PUBLIC_BUILD=true only for a local preview.')
    process.exitCode = 1
  }
}

if (process.env.DATABASE_URL) {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 1, connectionTimeoutMillis: 5000 })
  try {
    await checkCmsSchema(pool)
  } catch (error) {
    if (error.message.startsWith('CMS schema missing:')) console.error(error.message)
    console.error('Build stopped: the configured CMS database is unavailable or missing migrations. Restore the database and run migrations before building. For an intentional static preview, leave DATABASE_URL unset.')
    process.exitCode = 1
  } finally { await pool.end() }
} else console.log('Building a static content preview; online enquiry submission is disabled.')

if (!process.exitCode) {
  const child = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'build', '--webpack', ...process.argv.slice(2)], { env: process.env, stdio: 'inherit', windowsHide: true })
  child.on('error', error => { console.error(error.message); process.exitCode = 1 })
  child.on('exit', code => { process.exitCode = code ?? 1 })
  for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => child.kill())
}
