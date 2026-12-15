import fs from 'fs'
import sharp from 'sharp'

async function run() {
  console.log('1. Converting images from docx to public/images/ ...')
  const imgMap = [
    { src: 'image1.png', dst: 'efd-f-pro.webp' },
    { src: 'image2.jpeg', dst: 'fd-f1160.webp' },
    { src: 'image3.jpeg', dst: 'efd-f1560.webp' },
    { src: 'image4.jpeg', dst: 'efd-f1150.webp' },
    { src: 'image4.jpeg', dst: 'fe-f1120.webp' },
    { src: 'image5.png', dst: 'fd-fs3000.webp' },
    { src: 'image6.png', dst: 'efd-icheck.webp' },
    { src: 'image7.jpeg', dst: 'efd-fsb02.webp' },
  ]

  for (const { src, dst } of imgMap) {
    const srcPath = `docs/sources/docx_extracted/${src}`
    const dstPath = `public/images/${dst}`
    if (fs.existsSync(srcPath)) {
      const buf = fs.readFileSync(srcPath)
      await sharp(buf).webp({ quality: 90 }).toFile(dstPath)
      console.log(`  Converted ${src} -> ${dstPath}`)
    }
  }

  console.log('\n2. Reading parsed docx products...')
  const docxProducts = JSON.parse(fs.readFileSync('docs/sources/docx_extracted/parsed_products.json', 'utf8'))
  const existingProducts = JSON.parse(fs.readFileSync('src/data/products.json', 'utf8'))

  // Helper to parse blocks
  function parseDocxProduct(p) {
    let mode = ''
    const blocks = {
      overview: [],
      advantages: [],
      parameters: [],
      applications: []
    }
    for (const line of p.lines) {
      if (line === '产品概述') { mode = 'overview'; continue; }
      if (line === '核心优势') { mode = 'advantages'; continue; }
      if (line === '主要参数') { mode = 'parameters'; continue; }
      if (line === '应用场景') { mode = 'applications'; continue; }
      if (line === '产品图片') { mode = 'image'; continue; }
      if (mode && line) blocks[mode].push(line)
    }

    // Process advantages into pairs of heading and text
    const advantageSections = []
    const advantageBullets = []
    for (let i = 0; i < blocks.advantages.length; i += 2) {
      const heading = blocks.advantages[i]
      const text = blocks.advantages[i + 1] || ''
      if (heading) {
        advantageSections.push({ heading, text })
        advantageBullets.push(heading)
      }
    }

    // Process parameters into key/value
    const paramItems = []
    for (const line of blocks.parameters) {
      const splitIdx = line.indexOf('：') !== -1 ? line.indexOf('：') : line.indexOf(':')
      if (splitIdx !== -1) {
        const key = line.slice(0, splitIdx).trim()
        const value = line.slice(splitIdx + 1).trim()
        if (key && value) {
          paramItems.push({ label: key, value })
        }
      } else if (line.trim()) {
        paramItems.push({ label: '技术参数', value: line.trim() })
      }
    }

    return {
      title: p.title,
      overview: blocks.overview.join('\n\n'),
      advantageSections,
      advantageBullets,
      parameters: paramItems,
      rawParametersText: blocks.parameters.join('\n'),
      applications: blocks.applications
    }
  }

  const parsedList = docxProducts.map(parseDocxProduct)

  // Map each parsed product to slug in existingProducts
  const slugMappings = [
    { match: 'FD-F-Pro', slug: 'efd-f-pro', model: 'FD-F-Pro', imagePath: '/images/efd-f-pro.webp', category: 'forensics' },
    { match: 'FD-F1160', slug: 'fd-f1160', fallbackSlug: 'efd-f1160', model: 'FD-F1160', imagePath: '/images/fd-f1160.webp', category: 'rapid-testing' },
    { match: 'FD-F1560', slug: 'efd-f1560', model: 'FD-F1560', imagePath: '/images/efd-f1560.webp', category: 'rapid-testing' },
    { match: 'FD-F1150', slug: 'efd-f1150', model: 'FD-F1150', imagePath: '/images/efd-f1150.webp', category: 'rapid-testing' },
    { match: 'FD-FS3000', slug: 'fd-fs3000', model: 'FD-FS3000', imagePath: '/images/fd-fs3000.webp', category: 'rapid-testing' },
    { match: 'FD-iCheck', slug: 'efd-icheck', model: 'FD-iCheck', imagePath: '/images/efd-icheck.webp', category: 'rapid-testing' },
    { match: 'EFD-FSB02', slug: 'efd-fsb02', model: 'EFD-FSB02', imagePath: '/images/efd-fsb02.webp', category: 'spectroscopy' },
    { match: 'FE-F1120', slug: 'fe-f1120', model: 'FE-F1120', imagePath: '/images/fe-f1120.webp', category: 'online-analysis' },
  ]

  for (const item of slugMappings) {
    const docxItem = parsedList.find(p => p.title.includes(item.match))
    if (!docxItem) {
      console.log(`Warning: could not find match for ${item.match}`)
      continue
    }

    let target = existingProducts.find(p => p.slug === item.slug)
    if (!target && item.fallbackSlug) {
      target = existingProducts.find(p => p.slug === item.fallbackSlug)
    }

    const sections = [
      {
        heading: '技术特点与核心原理',
        text: docxItem.overview
      },
      ...docxItem.advantageSections,
      {
        heading: '主要技术参数',
        text: docxItem.rawParametersText || '详见具体规格书与出厂参数检测报告。'
      },
      {
        heading: '典型应用场景与业务领域',
        text: docxItem.applications.join('\n\n')
      }
    ]

    if (target) {
      console.log(`Updating existing product [${target.slug}] -> ${docxItem.title}`)
      target.title = docxItem.title
      target.model = item.model
      target.description = docxItem.overview
      target.imagePath = item.imagePath
      target.features = docxItem.advantageBullets.slice(0, 5)
      target.applications = docxItem.applications
      target.sections = sections
      if (docxItem.parameters.length) {
        target.parameters = docxItem.parameters
      }
    } else {
      console.log(`Adding new product from docx: [${item.slug}] -> ${docxItem.title}`)
      const newProduct = {
        title: docxItem.title,
        slug: item.slug,
        model: item.model,
        category: item.category,
        description: docxItem.overview,
        imagePath: item.imagePath,
        sourceUrl: 'https://www.zhz-tech.com/h-col-104.html',
        evidence: '依据公司2026年9月最新《快速检测设备0917》官方技术规格书更新。',
        parameters: docxItem.parameters,
        features: docxItem.advantageBullets.slice(0, 5),
        applications: docxItem.applications,
        sections: sections,
        sortOrder: existingProducts.length + 1,
        featured: true,
        availability: 'consult',
        solutionSlugs: ['public-security', 'food-safety', 'agricultural-enforcement']
      }
      existingProducts.push(newProduct)
    }
  }

  fs.writeFileSync('src/data/products.json', JSON.stringify(existingProducts, null, 2), 'utf8')
  console.log(`\nUpdated src/data/products.json successfully. Total products: ${existingProducts.length}`)
}

run().catch(console.error)
