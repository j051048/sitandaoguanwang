// Public website assets only. Never scan the CMS or the private originals directory.
import sharp from 'sharp'
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'

const sources = {
  'logo.webp': [192,320,480],
  'school-kitchen.webp': [480,828,1080],
  'school-oversight.webp': [480,828,1080],
  'school-sample-cabinet.png': [192,255],
  'school-sample-combined.png': [192,254],
  'product-photos/agr-e10s.webp': [256,384,750],
  'product-photos/efd-f.webp': [256,384,750],
  'product-photos/efd-f-pro.webp': [256,384,750],
  'product-photos/efd-f1560.webp': [256,384,750],
  'product-photos/school-morning-check.webp': [256,384,750],
  'product-photos/school-sample-station.webp': [256,384,750],
  'product-photos/school-sample-cabinet.webp': [256,384,750],
  'product-photos/school-sample-workstation.webp': [256,384,750],
  'product-photos/school-edge-box.webp': [256,384,750],
}
const check = process.argv.includes('--check')
const file = 'src/data/image-variants.json'
const data = check ? JSON.parse(readFileSync(file)) : {}
const hash = b => createHash('sha256').update(b).digest('hex').slice(0,16)
if (!check) mkdirSync('public/images/resized',{recursive:true})
for (const [name,widths] of Object.entries(sources)) {
  const src = '/images/'+name
  const input = readFileSync('public'+src)
  const meta = await sharp(input).metadata()
  if (!check) {
    data[src] = {source:hash(input), variants:[]}
    for (const width of widths) {
      if (width>meta.width) continue
      const bytes = await sharp(input).resize({width,withoutEnlargement:true}).webp({quality:88,alphaQuality:100}).toBuffer()
      if (bytes.length>=input.length) continue
      const id = hash(bytes)
      writeFileSync('public/images/resized/'+id+'.webp',bytes)
      data[src].variants.push([width,id])
    }
  }
  assert.equal(data[src].source,hash(input),'Rebuild image variants for '+src)
  for (const [w,id] of data[src].variants) {
    const bytes = readFileSync('public/images/resized/'+id+'.webp')
    const resized = await sharp(bytes).metadata()
    assert.ok(hash(bytes)===id && bytes.length<input.length && resized.width===w && w<=meta.width)
    assert.equal(resized.format,'webp')
    if (meta.hasAlpha) assert.ok(resized.hasAlpha)
  }
}
assert.deepEqual(Object.keys(data),Object.keys(sources).map(name=>'/images/'+name))
if (!check) writeFileSync(file,JSON.stringify(data,null,2)+'\n')
console.log('Validated public image variants:',Object.values(data).flatMap(d=>d.variants).length)
