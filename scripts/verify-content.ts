import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { existsSync } from 'node:fs'
import products from '../src/data/products.json'
import images from '../src/data/images.json'
import { articleSeeds, caseSeeds, solutionSeeds } from '../src/data/editorial'
import { productEn } from '../src/data/content-en/products'
import { solutionEn } from '../src/data/content-en/solutions'
import { caseEn } from '../src/data/content-en/cases'
import { articleEn } from '../src/data/content-en/articles'
import { productTitleEn, solutionTitleEn, caseTitleEn, articleTitleEn } from '../src/data/content-en/titles'
import { categories, navigation, aboutNavigation } from '../src/lib/constants'
import parameterEvidence from '../docs/sources/parameter-extraction-2026-09-28.json'
import { validateContent } from './content-validation'

const root = fileURLToPath(new URL('../', import.meta.url))
const collections = [
  { name: 'products', route: 'products', documents: products, translations: productEn, titles: productTitleEn },
  { name: 'solutions', route: 'solutions', documents: solutionSeeds, translations: solutionEn, titles: solutionTitleEn },
  { name: 'cases', route: 'cases', documents: caseSeeds, translations: caseEn, titles: caseTitleEn },
  { name: 'articles', route: 'insights', documents: articleSeeds, translations: articleEn, titles: articleTitleEn },
]
const result = validateContent({
  publicDirectory: path.join(root, 'public'),
  collections,
  categories: categories.map(c => c.slug),
  extraContent: { images, navigation, aboutNavigation },
  parameterEvidence: parameterEvidence.products,
})

for (const file of ['docs/sources/original-catalog.json', 'docs/sources/company-evidence.json', 'docs/sources/asset-manifest.json', 'docs/sources/docx_extracted/parsed_products.json']) {
  if (!existsSync(path.join(root, file))) result.errors.push({ code: 'missing-source-file', location: file, message: '本地来源归档不存在' })
}

for (const issue of result.errors) console.error(`ERROR [${issue.code}] ${issue.location}: ${issue.message}`)
for (const issue of result.warnings) console.warn(`WARN [${issue.code}] ${issue.location}: ${issue.message}`)
console.log(`内容校验：${collections.map(c => `${c.name} ${c.documents.length}`).join('，')}；本地图片 ${result.checkedImages}；产品参数 ${products.filter(p => p.parameters.length).length}/${products.length}。`)
console.log(`新增参数来源核验：${parameterEvidence.products.length} 款，${parameterEvidence.products.reduce((sum, p) => sum + p.rows.length, 0)} 个中英对照字段。`)
console.log(`结果：${result.errors.length} 个错误，${result.warnings.length} 个警告。此命令检查本地引用与覆盖，不等同于技术性能或外部链接可用性认证。`)
console.log('正式规格、测试条件、来源疑点和运营复核事项见 docs/product-parameter-review.md。')
if (result.errors.length) process.exitCode = 1
