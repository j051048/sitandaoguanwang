import fs from 'fs'

const data = JSON.parse(fs.readFileSync('docs/sources/docx_extracted/extracted_content.json', 'utf8'))

let currentProduct = null
const products = []

for (const el of data.elements) {
  if (el.type === 'paragraph') {
    const text = el.text.trim()
    const match = text.match(/^(\d+)[\.、\s]+(.+)/)
    if (match && (match[2].includes('仪') || match[2].includes('机') || match[2].includes('箱') || match[2].includes('FD-') || match[2].includes('EFD-') || match[2].includes('取证'))) {
      if (currentProduct) products.push(currentProduct)
      currentProduct = {
        number: match[1],
        title: match[2].trim(),
        images: [],
        lines: []
      }
    } else if (currentProduct) {
      if (el.images && el.images.length) {
        for (const id of el.images) {
          const filename = data.relMap[id]
          if (filename) currentProduct.images.push(filename)
        }
      }
      if (text) {
        currentProduct.lines.push(text)
      }
    }
  }
}
if (currentProduct) products.push(currentProduct)

console.log('Total products found:', products.length)
for (const p of products) {
  console.log('----------------------------------------------------')
  console.log(`Product #${p.number}: ${p.title}`)
  console.log(`Images: ${p.images.join(', ')}`)
  console.log(`Total lines: ${p.lines.length}`)
  console.log(`Summary snippet: ${p.lines.slice(0, 3).join(' | ')}`)
}

fs.writeFileSync('docs/sources/docx_extracted/parsed_products.json', JSON.stringify(products, null, 2), 'utf8')
console.log('Saved parsed products to docs/sources/docx_extracted/parsed_products.json')
