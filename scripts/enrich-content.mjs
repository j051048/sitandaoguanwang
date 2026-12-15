import fs from 'node:fs'
import path from 'node:path'

const origCatalog = JSON.parse(fs.readFileSync('docs/sources/original-catalog.json', 'utf8'))
const productsJson = JSON.parse(fs.readFileSync('src/data/products.json', 'utf8'))

function parseContentExcerpt(excerpt) {
  if (!excerpt) return { sections: [], features: [], applications: [] }
  const sections = []
  const features = []
  const applications = []

  // 1. 提取产品优势
  const advMatch = excerpt.match(/产品优势\s+([\s\S]*?)(?=应用场景|定制化检测项目|相关产品|$)/)
  if (advMatch) {
    const text = advMatch[1].trim()
    sections.push({
      heading: '产品核心优势',
      text: text.replace(/○/g, '\n• ')
    })
    const items = text.split(/○|\n/).map(s => s.trim()).filter(Boolean)
    items.forEach(item => {
      if (item.length > 2 && item.length < 30) features.push(item)
    })
  }

  // 2. 提取应用场景
  const scenMatch = excerpt.match(/应用场景\s+([\s\S]*?)(?=定制化检测项目|相关产品|产品优势|$)/)
  if (scenMatch) {
    const text = scenMatch[1].trim()
    sections.push({
      heading: '适用场景与行业应用',
      text: text.replace(/○/g, '\n• ')
    })
    const items = text.split(/○|\n|\s{2,}/).map(s => s.trim()).filter(Boolean)
    items.forEach(item => {
      if (item.length > 2 && item.length < 25) applications.push(item)
    })
  }

  // 3. 提取检测项目 / 检测指标
  const testMatch = excerpt.match(/定制化检测项目\s+([\s\S]*?)(?=相关产品|相关新闻|$)/)
  if (testMatch) {
    const text = testMatch[1].trim()
    sections.push({
      heading: '检测能力与涵盖指标',
      text: text
    })
  }

  // 4. 提取技术原理或前沿特性
  const introMatch = excerpt.match(/^([\s\S]*?)(?=产品优势|应用场景|$)/)
  if (introMatch) {
    const text = introMatch[1].trim()
    if (text.length > 50) {
      sections.unshift({
        heading: '技术特点与系统概述',
        text: text
      })
    }
  }

  return { sections, features, applications }
}

// 丰富每个产品
for (const p of productsJson) {
  const origP = origCatalog.products.find(x => x.name.trim().toLowerCase() === p.title.trim().toLowerCase() || (p.model && x.model && x.model.trim().toLowerCase() === p.model.trim().toLowerCase()))
  if (origP && origP.evidence && origP.evidence.contentExcerpt) {
    const { sections, features, applications } = parseContentExcerpt(origP.evidence.contentExcerpt)
    if (sections.length > 0) {
      p.sections = sections
    }
    if (features.length > 0 && (!p.features || p.features.length === 0)) {
      p.features = features.slice(0, 8).map(text => ({ text }))
    }
    if (applications.length > 0 && (!p.applications || p.applications.length === 0)) {
      p.applications = applications.slice(0, 8).map(text => ({ text }))
    }
  }
}

fs.writeFileSync('src/data/products.json', JSON.stringify(productsJson, null, 2), 'utf8')
console.log('Successfully enriched products.json with detailed original content!')
