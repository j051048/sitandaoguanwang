// Reuse the active disposable verify-backend --hold environment without printing it.
import { readFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import assert from 'node:assert/strict'
const cfg = JSON.parse(readFileSync('.local/review-integration-env.json','utf8'))
assert(cfg.BACKEND_VERIFY_RUN_ID && cfg.SEED_ADMIN_EMAIL === 'admin@verification.invalid')
assert.equal(new URL(cfg.DATABASE_URL).hostname,'127.0.0.1')
assert.match(cfg.NEXT_PUBLIC_SITE_URL,/^http:\/\/127\.0\.0\.1:\d+$/)
assert.equal(new URL(cfg.INQUIRY_WEBHOOK_URL).hostname,'127.0.0.1')
assert(!process.argv[2] || ['measure','load','lifecycle'].includes(process.argv[2]))
const env = {...process.env,...cfg,OPS_ALERT_WEBHOOK:''}
for(const [name,args] of Object.entries({
  measure:['--import','tsx','scripts/stage3-measure.ts'],
  load:['scripts/stage3-load.mjs'],
  lifecycle:['scripts/stage3-acceptance.mjs'],
})){
  if (process.argv[2] && process.argv[2] !== name) continue
  const result=spawnSync(process.execPath,args,{env,stdio:'inherit',windowsHide:true})
  if(result.status!==0)process.exit(result.status ?? 1)
}
