#!/usr/bin/env node
/**
 * D02：软件平台型号/版本的逐条映射与可重复导入。
 *
 * 默认 dry-run，只打印映射；加 --apply 才写入 src/data/products.json（保留 slug、引用、历史与人工编辑内容）。
 * 重复运行不会重复写入；--report 指定证据输出路径（默认 .local/evidence-20261213/d02/mapping.json）。
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'

const args = process.argv.slice(2)
const apply = args.includes('--apply')
const reportArg = args.find((arg) => arg.startsWith('--report='))
const reportPath = reportArg ? reportArg.slice('--report='.length) : '.local/evidence-20261213/d02/mapping.json'
const file = 'src/data/products.json'

const DEPLOYMENT_LABELS = /部署|客户端|系统架构|架构|交付/
const products = JSON.parse(readFileSync(file, 'utf8'))

const plan = products.map((product) => {
  const software = product.category === 'digital-platforms'
  const match = (product.parameters || []).find((item) => item?.label && DEPLOYMENT_LABELS.test(item.label) && item.value)
  const deployment = software && match ? String(match.value).slice(0, 80) : null
  return {
    slug: product.slug,
    title: product.title,
    category: product.category,
    placeholderModel: product.model,
    productKind: software ? 'software' : 'hardware',
    deployment,
    softwareVersion: product.softwareVersion || null,
    action: 'unchanged',
  }
})

let changed = 0
for (const item of plan) {
  const product = products.find((entry) => entry.slug === item.slug)
  const nextKind = item.productKind
  const nextDeployment = item.deployment ?? product.deployment ?? null
  if (product.productKind !== nextKind || (nextDeployment || null) !== (product.deployment || null)) {
    item.action = 'update'
    changed += 1
    if (apply) {
      product.productKind = nextKind
      if (nextDeployment) product.deployment = nextDeployment
      else delete product.deployment
    }
  }
}

const softwareCount = plan.filter((item) => item.productKind === 'software').length
const report = {
  generatedAt: new Date().toISOString(),
  applied: apply,
  file,
  total: plan.length,
  softwareCount,
  changed,
  note: '软件记录不写版本号；deployment 只从现有参数（客户端/部署/架构）推导，没有就保持为空，由页面显示“按项目确认”。',
  plan,
}

mkdirSync(dirname(reportPath), { recursive: true })
writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`)
if (apply && changed > 0) writeFileSync(file, `${JSON.stringify(products, null, 2)}\n`)

console.log(`${apply ? 'APPLIED' : 'DRY-RUN'} ${changed}/${plan.length} changed, ${softwareCount} software records, report: ${reportPath}`)
for (const item of plan) {
  if (item.productKind === 'software') console.log(`  ${item.slug.padEnd(34)} kind=${item.productKind} deployment=${item.deployment ?? '-'} version=${item.softwareVersion ?? '(隐藏)'}`)
}
