import type { Payload } from 'payload'
import productSeeds from '../src/data/products.json'
import extraction from '../docs/sources/parameter-extraction-2026-09-28.json'
import { parameterSyncDecision } from './product-parameter-sync'

const usage = `补齐 CMS 中仍为空且原文未改写的产品参数。
默认仅预览；显式 --apply 才更新产品。--help 不连接数据库。
环境变量：DATABASE_URL、PAYLOAD_SECRET、PRODUCT_SYNC_ADMIN_EMAIL、PRODUCT_SYNC_ADMIN_PASSWORD。
先运行 npm run verify:content，再运行：
  npm run sync:parameters
  npm run sync:parameters -- --apply
正常管理员身份验证、权限和发布审核照常执行；不使用 seed 或 overrideAccess 绕过。`

async function main() {
  const args = process.argv.slice(2)
  if (args.includes('--help')) { console.log(usage); return }
  if (args.some(arg => arg !== '--apply') || args.filter(arg => arg === '--apply').length > 1) throw new Error('未知或重复选项。使用 --help 查看说明。')
  const apply = args.includes('--apply')
  const email = process.env.PRODUCT_SYNC_ADMIN_EMAIL
  const password = process.env.PRODUCT_SYNC_ADMIN_PASSWORD
  if (!process.env.DATABASE_URL || !process.env.PAYLOAD_SECRET || !email || !password) throw new Error('缺少运行环境或管理员凭据。使用 --help 查看所需变量；不要把密码放在命令行参数中。')
  // CLI must never enable development schema push, including during dry-run.
  Object.assign(process.env, { NODE_ENV: 'production' })
  const [{ getPayload }, { default: configPromise }] = await Promise.all([import('payload'), import('../src/payload.config')])
  const config = await configPromise
  const sourceBySlug = new Map(productSeeds.map(product => [product.slug, product]))
  const evidenceBySlug = new Map(extraction.products.map(product => [product.slug, product]))
  const productCollection = config.collections.find(collection => collection.slug === 'products')
  if (!productCollection) throw new Error('找不到 products 集合配置。')
  // This guard exists only in the maintenance process. Existing publication hooks
  // still run, and no server/API hook gains a bypass from the context marker.
  productCollection.hooks.beforeChange = [...(productCollection.hooks.beforeChange || []), ({ data, originalDoc, req, context }) => {
    if (context?.maintenance !== 'verified-product-parameter-backfill') return data
    if (req.user?.role !== 'admin' || !originalDoc) throw new Error('参数维护必须由已验证管理员操作既有产品。')
    if (originalDoc.updatedAt !== context.expectedUpdatedAt) throw new Error('产品在预览后已被更新，停止写入，请重新预览。')
    const decision = parameterSyncDecision(originalDoc, sourceBySlug.get(originalDoc.slug), evidenceBySlug.get(originalDoc.slug))
    if (!decision.eligible) throw new Error(`停止写入：${decision.reason}`)
    const submitted = (data.parameters || []).map((parameter: { label: string; value: string }) => ({ label: parameter.label, value: parameter.value }))
    if (data._status !== originalDoc._status || JSON.stringify(submitted) !== JSON.stringify(decision.parameters)) throw new Error('维护请求必须保留发布状态且仅写入核验后的参数。')
    return data
  }]
  let payload: Payload | undefined
  try {
    payload = await getPayload({ config })
    const login = await payload.login({ collection: 'users', data: { email, password }, depth: 0, overrideAccess: false })
    if (!login.user || login.user.role !== 'admin') throw new Error('此维护命令仅允许现有管理员账号执行。')
    const user = login.user
    console.log(`${apply ? 'APPLY' : 'DRY-RUN'}：只补空参数；原文必须完全匹配；不修改审核状态、发布状态或其他内容。`)
    let eligible = 0
    let updated = 0
    let skipped = 0
    for (const evidence of extraction.products) {
      const result = await payload.find({ collection: 'products', where: { slug: { equals: evidence.slug } }, limit: 2, depth: 0, draft: true, user, overrideAccess: false })
      if (result.docs.length !== 1) { console.log(`SKIP ${evidence.slug}: ${result.docs.length ? 'slug 不唯一' : 'CMS 中没有此产品'}`); skipped++; continue }
      const current = result.docs[0]
      const decision = parameterSyncDecision(current, sourceBySlug.get(evidence.slug), evidence)
      if (!decision.eligible) { console.log(`SKIP ${evidence.slug}: ${decision.reason}`); skipped++; continue }
      eligible++
      console.log(`${apply ? 'UPDATE' : 'WOULD UPDATE'} ${current.slug}: ${decision.parameters.length} 个字段，状态 ${current._status} / ${current.reviewStatus}`)
      if (!apply) continue
      // Read again immediately before updating. The hook repeats the eligibility
      // and timestamp checks against Payload's actual original document.
      const latest = await payload.findByID({ collection: 'products', id: current.id, depth: 0, draft: true, user, overrideAccess: false })
      if (latest.updatedAt !== current.updatedAt) throw new Error(`产品 ${current.slug} 在预览后发生变化，已停止；可安全重新运行。`)
      await payload.update({
        collection: 'products', id: current.id, depth: 0,
        data: { parameters: decision.parameters, _status: current._status },
        draft: current._status === 'draft', user, overrideAccess: false, overrideLock: false,
        context: { maintenance: 'verified-product-parameter-backfill', expectedUpdatedAt: current.updatedAt },
      })
      updated++
    }
    console.log(`完成：符合 ${eligible} 款，已更新 ${updated} 款，跳过 ${skipped} 款。${apply ? '再次运行会跳过已有参数的记录。CLI 不会刷新正在运行的 Next 缓存，请部署/重启站点或通过后台触发重新验证后检查页面。' : '未写入产品内容；确认本次清单后使用 --apply。身份验证可能产生正常的登录/会话记录。'}`)
  } finally { await payload?.destroy() }
}

main().then(() => {
  // Payload may retain background timers after destroy(); this is a one-shot CLI.
  process.exit(0)
}).catch(error => {
  // Do not print connection strings, auth payloads or full database errors.
  console.error(error instanceof Error && !/(postgres(?:ql)?:\/\/|password|ECONN)/i.test(error.message) ? error.message : '参数同步失败，请检查数据库连接、管理员凭据和后台日志。')
  process.exit(1)
})
