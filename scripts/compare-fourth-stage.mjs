import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import path from 'node:path'

const [before,after,output] = process.argv.slice(2)
assert.ok(before && after && output,'Provide two measurement folders and an output JSON filename')
const load = (dir,file) => JSON.parse(readFileSync(path.join(dir,file),'utf8'))
function audit(dir) {
  const files = readdirSync(dir).filter(f=>/^perf-.*-throttled\.json$/.test(f))
  assert.equal(files.length,1,'Use one throttled run per directory')
  const data = load(dir,files[0])
  assert.ok(data.throttle && data.runs===3 && data.sampleMs===1200 && data.results.length===12)
  return data.results.map(r=>{
    assert.ok(r.ok && r.samples.length===3 && r.samples.every(s=>s.status===200 && !s.errors.length && s.jsEncodedBytes>0),r.route)
    return {route:r.route,viewport:r.viewport,samples:r.samples.map(s=>({
      js:s.jsEncodedBytes,transfer:s.jsTransferBytes,prefetch:s.prefetchBytes,prefetchTransfer:s.prefetchTransfer,
      cls:s.cls,shifts:s.shifts,lcpMs:s.lcp,maxTaskMs:s.longTaskMax,
    }))}
  })
}
const evidence = {before:audit(before),after:audit(after)}
for (const [i,r] of evidence.after.entries()) {
  const baseline=evidence.before[i]
  assert.ok(r.viewport===baseline.viewport && r.route===baseline.route)
  const pair=(samples,key)=>samples.map(s=>s[key]).sort((a,b)=>a-b).slice(1).join('/')
  console.log(r.viewport,r.route,pair(baseline.samples,'js'),...['js','transfer','prefetch','cls'].map(k=>pair(r.samples,k)))
  assert.ok(r.samples.every(s=>s.cls<=0.1))
}
const manifest = load('src/data','image-variants.json')
const previous = load(before,'images.json')
const current = load(after,'images.json')
assert.equal(previous.length,12)
assert.equal(current.length,12)
evidence.images = current.map(({key,rows},i)=>{
  assert.equal(previous[i].key,key)
  assert.equal(rows.length,previous[i].rows.length)
  const sum=items=>items.reduce((s,r)=>s+r.bytes,0)
  const beforeBytes=sum(previous[i].rows), afterBytes=sum(rows)
  assert.ok(afterBytes<=beforeBytes && afterBytes>0,key)
  for (const [j,row] of rows.entries()) {
    const prior = previous[i].rows[j]
    const matches = prior.src===row.src || manifest[prior.src]?.variants.some(
      ([width,id])=>width===row.widthPx && '/images/resized/'+id+'.webp'===row.src)
    assert.ok(matches && row.loaded && !row.src.includes('/original/'),key)
    // At fixed CSS height, rounding the encoded height can change auto width by one pixel.
    assert.ok(Math.abs(row.width-prior.width)<=1 && row.bytes<=prior.bytes,key)
  }
  return {key,beforeBytes,afterBytes,before:previous[i].rows,after:rows}
})
evidence.layout=load(after,'layout.json')
assert.equal(new Set(evidence.layout.map(r=>r.route+':'+r.width)).size,98)
assert.ok(evidence.layout.every(r=>!r.error && r.overflow<=1 && r.action))
writeFileSync(output,JSON.stringify(evidence,null,2)+'\n')
