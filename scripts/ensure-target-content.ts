import { Client } from 'pg'
import { inspectContentState, LEGACY_COMPANY_NAME } from './content-migration'

/**
 * 启动时内容守卫：
 * - 旧站迁移前创建的内容（迁移记录时间之前的文档，含旧公司名数据）自动清理并补齐目标内容；
 * - 新库尚无目标内容时自动导入；
 * - 目标内容已就绪时快速退出，不触碰后台已有数据。
 *
 * RUN_SEED=0/false 只关闭“空库/缺内容时自动补齐”；旧站遗留内容、旧公司名与目标站已下架内容
 * 始终会被清理同步，避免 RUN_SEED=0 的已有部署继续展示旧品牌或已下架的板块。RUN_SEED=1/true
 * 强制执行；默认 auto。
 */
const mode = (process.env.RUN_SEED ?? 'auto').toLowerCase()
const disabled = mode === '0' || mode === 'false'

if (!process.env.DATABASE_URL) {
  console.error('[content] DATABASE_URL is not set; skipping content check')
  process.exit(0)
}

const client = new Client({ connectionString: process.env.DATABASE_URL })
await client.connect()

let state
try {
  state = await inspectContentState(client)
} finally {
  await client.end()
}

if (!state.schemaReady) {
  console.log(JSON.stringify({ targetContent: 'skipped', reason: 'schema not ready' }))
  process.exit(0)
}

const forced = mode === '1' || mode === 'true'
const legacyDetected = state.legacyTotal > 0 || state.companyName === LEGACY_COMPANY_NAME
const contentDrift = state.staleTotal > 0
if (disabled && !legacyDetected && !contentDrift) {
  console.log(JSON.stringify({
    targetContent: 'skipped',
    reason: 'RUN_SEED disabled and no legacy or retired content detected',
    legacyTotal: state.legacyTotal,
    staleTotal: state.staleTotal,
    target: state.target,
  }))
  process.exit(0)
}
if (!forced && !disabled && !state.needsSync) {
  console.log(JSON.stringify({
    targetContent: 'up-to-date',
    legacyTotal: state.legacyTotal,
    staleTotal: state.staleTotal,
    target: state.target,
    companyName: state.companyName,
  }))
  process.exit(0)
}

console.log(JSON.stringify({
  targetContent: forced ? 'forced' : legacyDetected ? 'legacy-sync' : contentDrift ? 'content-sync' : 'sync-required',
  legacy: state.legacy,
  legacyTotal: state.legacyTotal,
  stale: state.stale,
  staleTotal: state.staleTotal,
  target: state.target,
  companyName: state.companyName,
}, null, 2))

await import('./import-target')
