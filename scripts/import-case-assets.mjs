import fs from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

// Default is read-only. Reject unknown flags before considering any write.
const args = process.argv.slice(2)
const apply = args.includes('--apply')
const directories = args.filter(arg => !arg.startsWith('--'))
if (directories.length > 1 || args.some(arg => arg.startsWith('--') && !['--apply', '--dry-run'].includes(arg)) ||
    (apply && args.includes('--dry-run'))) throw new Error('用法：传入一个素材目录，默认预览，仅 --apply 执行写入。')
const sourceArg = directories[0]

// 2026-09 新版案例资料（微信收到的 Word 文档）导入脚本。
// 用法：先把 .doc 转成 .docx 并解压到 <sourceDir>/<doc>/word/media，
// 即 node scripts/import-case-assets.mjs .local/media
// 图注与图片的对应关系来自文档正文顺序（见 .local/agri.txt、.local/huli.txt 的提取结果）。
const sourceDir = path.resolve(sourceArg || '.local/media')
const docs = {
  agri: '农业应用案例.doc',
  huli: '湖里公安案例.doc',
}
const mapping = [
  { doc: 'agri', file: 'image2.jpeg', target: 'case-hubei-enforcement-training', caption: '湖北省农业综合执法培训' },
  { doc: 'agri', file: 'image3.jpeg', target: 'case-hubei-input-screening', caption: '湖北省农业投入品快检筛查活动' },
  { doc: 'agri', file: 'image4.jpeg', target: 'case-hubei-pesticide-crackdown', caption: '湖北省农药打假保障' },
  { doc: 'agri', file: 'image5.jpeg', target: 'case-zhejiang-enforcement-training', caption: '浙江省农业综合执法培训' },
  { doc: 'agri', file: 'image6.jpeg', target: 'case-zhejiang-input-supervision', caption: '浙江省投入品监管培训现场演示' },
  { doc: 'agri', file: 'image7.jpeg', target: 'case-moa-harbin-training', caption: '农业农村部执法培训（哈尔滨站）' },
  { doc: 'agri', file: 'image8.jpeg', target: 'case-xiamen-farm-record-training', caption: '厦门农事记录溯源平台培训' },
  { doc: 'agri', file: 'image9.jpeg', target: 'case-moa-guangxi-training', caption: '农业农村部农资打假培训（广西站）' },
  { doc: 'agri', file: 'image10.jpeg', target: 'case-fujian-fishery-training', caption: '福建省海洋与渔业执法培训' },
  { doc: 'huli', file: 'image2.jpeg', target: 'case-huli-lab-corridor', caption: '图1 快速检测室走廊一览' },
  { doc: 'huli', file: 'image3.jpeg', target: 'case-huli-lab-corner-1', caption: '图2 快速检测室一角' },
  { doc: 'huli', file: 'image4.jpeg', target: 'case-huli-lab-corner-2', caption: '图3 快速检测室一角' },
  { doc: 'huli', file: 'image5.jpeg', target: 'case-huli-inspection-visit', caption: '图4 公安检查组参观指导' },
  { doc: 'huli', file: 'image6.jpeg', target: 'case-huli-equipment-briefing', caption: '图5 向领导讲解设备' },
  { doc: 'huli', file: 'image7.jpeg', target: 'case-huli-equipment-demo', caption: '图6 检察组领导体验设备' },
]

if (apply) await fs.mkdir('public/images', { recursive: true })
const manifestPath = 'docs/sources/asset-manifest.json'
const manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8'))
const entries = []
for (const item of mapping) {
  const from = path.join(sourceDir, item.doc, 'word/media', item.file)
  const target = `/images/${item.target}.webp`
  const image = sharp(from).resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 88 })
  const info = apply ? await image.toFile(`public${target}`) : (await image.toBuffer({ resolveWithObject: true })).info
  entries.push({
    target,
    originalFile: `${docs[item.doc]}#word/media/${item.file}`,
    sourceUrl: '',
    sourcePage: `${docs[item.doc]}（2026-09 新版案例资料）`,
    caption: item.caption,
    transformation: `WebP quality 88, max width 1600, no crop (${info.width}x${info.height})`,
  })
}
const merged = [...manifest.filter(m => !entries.some(e => e.target === m.target)), ...entries]
if (apply) await fs.writeFile(manifestPath, `${JSON.stringify(merged, null, 2)}\n`)
if (!apply) console.log(`[预览] 将写入 ${entries.length} 张案例图片并更新清单`, entries.map(entry => entry.target))
else console.log(`Imported ${entries.length} case images: ${entries.map(e => e.target).join(', ')}`)
