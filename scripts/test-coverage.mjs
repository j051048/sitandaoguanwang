#!/usr/bin/env node
/**
 * C06：单元测试覆盖率门禁。
 * 只统计规则/业务核心模块（咨询、回访、审核恢复、选型、性能采样、备份、日志等），
 * 存量的页面与 CMS 组件不计入门禁，避免用未覆盖的历史代码稀释新增逻辑的基线。
 *
 * 用法：node scripts/test-coverage.mjs [--report-only]
 *   --report-only 只打印覆盖率，不应用阈值（用于存量差距记录）。
 */
import { spawnSync } from 'node:child_process'

const CORE_MODULES = [
  'src/lib/notification-queue.ts',
  'src/lib/cron-locks.ts',
  'src/lib/draft-version.ts',
  'src/lib/version-diff.ts',
  'src/lib/review-version.ts',
  'src/lib/backup-crypto.ts',
  'src/lib/backup-manifest.ts',
  'src/lib/media-originals.ts',
  'src/lib/media-references.ts',
  'src/lib/rum.ts',
  'src/lib/operational-log.ts',
  'src/lib/inquiry-modes.ts',
  'src/lib/inquiry-validation.ts',
  'src/lib/school-selector/input.ts',
  'src/lib/school-selector/schema.ts',
  'src/lib/school-selector/submission.ts',
]

const reportOnly = process.argv.includes('--report-only')
const args = [
  '--import', 'tsx',
  '--test',
  '--experimental-test-coverage',
  ...CORE_MODULES.map((file) => `--test-coverage-include=${file}`),
]

if (!reportOnly) {
  args.push('--test-coverage-lines=85', '--test-coverage-branches=85', '--test-coverage-functions=85')
}

args.push('tests/*.test.ts')

const result = spawnSync(process.execPath, args, {
  encoding: 'utf8', maxBuffer: 16 * 1024 * 1024, shell: false,
  env: { ...process.env, FORCE_COLOR: '0' },
})
process.stdout.write(result.stdout || '')
process.stderr.write(result.stderr || '')
if (result.error) throw result.error
if (result.status !== 0) process.exit(result.status ?? 1)
const match = result.stdout.match(/version-diff\.ts\s*\|\s*[\d.]+\s*\|\s*([\d.]+)/)
console.log('Core branch target 85%, version-diff target 80%, actual:', match?.[1] ?? 'missing')
if (!reportOnly && !(Number(match?.[1]) >= 80)) process.exitCode = 1
