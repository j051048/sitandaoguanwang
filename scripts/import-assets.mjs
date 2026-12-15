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

const source = path.resolve(sourceArg || '../website-rebuild-20260915/source-assets')
const catalog = JSON.parse(await fs.readFile(path.join(source, 'catalog.json'), 'utf8'))
if (apply) await fs.mkdir('public/images', { recursive: true })
if (apply) await fs.mkdir('docs/sources', { recursive: true })
if (apply) await fs.mkdir('src/data', { recursive: true })
const manifest = []
async function copy(file, name, width = 1400) {
  const target = `/images/${name}.webp`
  const image = sharp(path.join(source, file)).resize({ width, withoutEnlargement: true }).webp({ quality: 88 })
  if (apply) await image.toFile(`public${target}`)
  else {
    const info = await image.metadata()
    console.log(`[预览] ${file} (${info.width}×${info.height}) → public${target}`)
  }
  const original = catalog.assets.find(a => a.file === file) || catalog.products.flatMap(p => p.images).find(a => a.file === file)
  manifest.push({ target, originalFile: file, sourceUrl: original?.sourceUrl, sourcePage: original?.sourcePage, sha256: original?.sha256, transformation: `WebP quality 88, max width ${width}, no crop` })
  return target
}
const products = []
const slugs = { '食药环侦业务管理系统': 'food-environment-platform', '设备数据管理平台': 'device-data-platform', '智慧农业系统': 'smart-agriculture', '农事记录平台': 'farm-records', '农业综合执法系统': 'agricultural-enforcement-platform', '地力调查数据系统': 'soil-survey', '智慧农贸市场快检系统': 'market-testing' }
for (const [index, p] of catalog.products.entries()) {
  if (!p.description || !p.images?.length) continue
  const slug = slugs[p.name] || p.model.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  if (!slug) continue
  const software = !p.model
  const category = software ? 'digital-platforms' : /TOF/.test(p.model) ? 'online-analysis' : /拉曼|土壤重金属/.test(p.name) ? 'spectroscopy' : /ZHZ-/.test(p.model) ? 'laboratory' : /取证|打假|消防/.test(p.name) ? 'forensics' : 'rapid-testing'
  const solutions = software ? (/农/.test(p.name) ? ['agricultural-enforcement', 'custom-development'] : ['public-security', 'food-safety', 'custom-development']) : /AGR/.test(p.model) ? ['agricultural-enforcement', 'testing-equipment'] : /TOF|ZHZ-|水质/.test(p.name) ? ['industrial-monitoring', 'testing-equipment'] : ['public-security', 'food-safety', 'testing-equipment']
  const description = p.description.replace(/为基层监管单位量身定制，融入多项专利技术，并通过多家权威检测机构的复核验证。/g, '').replace(/，是中国与全球新一代.*$/, '。')
  products.push({ title: p.name, slug, model: p.model || '软件平台', category, description, imagePath: await copy(p.images[0].file, slug, 1100), sourceUrl: p.sourceUrl, evidence: `原官网产品页面迁移；未补充未经核实的性能指标。来源：${p.sourceUrl}`, parameters: p.parameters || [], solutionSlugs: solutions, sortOrder: index, featured: [0, 2, 10, 24].includes(index), availability: 'consult', sections: [{ heading: '选型与配置', text: '请结合检测对象、样品条件、使用场景和数据联接需求确认适用配置。具体检测项目、性能指标、配套耗材及服务范围以正式技术资料和合同约定为准。' }] })
}
const selected = {
  logo: 'images/home-logo-1-19623def9e.png',
  hero: 'images/home-banner-2-e1200d0e44.webp',
  agriculture: 'images/home-banner-3-579a2e839e.webp',
  building: 'images/company-banner-1-c7dbfa57cb.webp',
  field: 'images/solution-content-22daa29024.jpg',
  training: 'images/solution-content-6692d20a20.jpg',
  inspection: 'images/solution-content-a974bd805d.jpg',
  platform: 'images/solution-content-ff79fd2e92.jpg',
}
const images = {}
for (const [name, file] of Object.entries(selected)) images[name] = await copy(file, name, name === 'hero' ? 2200 : 1600)
if (apply) await sharp(path.join(source, selected.logo)).extract({ left: 0, top: 0, width: 450, height: 540 }).resize(64, 64, { fit: 'contain', background: '#ffffff' }).png().toFile('public/icon.png')
if (apply) await fs.writeFile('src/data/products.json', JSON.stringify(products, null, 2))
if (apply) await fs.writeFile('src/data/images.json', JSON.stringify(images, null, 2))
if (apply) await fs.writeFile('docs/sources/asset-manifest.json', JSON.stringify(manifest, null, 2))
if (apply) await fs.copyFile(path.join(source, 'catalog.json'), 'docs/sources/original-catalog.json')
if (apply) await fs.copyFile(path.join(source, 'evidence/h-col-101.json'), 'docs/sources/company-evidence.json')
if (!apply) console.log(`[预览] ${products.length} 款产品，${manifest.length} 张图片。--apply 将覆盖产品与图片数据、图标、来源目录及清单。`)
else console.log(`Imported ${products.length} source-backed products and ${manifest.length} images.`)
