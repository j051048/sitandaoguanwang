import { test } from 'node:test'
import assert from 'node:assert/strict'
import imageLoader from '../src/lib/self-hosted-loader'
import { cardImageURL } from '../src/lib/content-image'

test('the public image manifest preserves unknown paths and keeps alpha variants bounded', () => {
  const src = '/images/school-kitchen.webp'
  assert.match(imageLoader({src,width:390}), /^\/images\/resized\/[a-f0-9]+\.webp$/)
  assert.notEqual(imageLoader({src,width:390}), imageLoader({src,width:780}))
  assert.equal(imageLoader({src,width:1920}),src)
  for (const url of ['/api/media/file/example.webp?v=123', src+'?v=3', '/images/unknown.webp']) {
    assert.equal(imageLoader({src:url,width:480}),url)
  }
  const cabinet = '/images/school-sample-cabinet.png'
  assert.match(imageLoader({src:cabinet,width:828}), /resized.*webp$/)
})

test('CMS card must be smaller, preserve the outline and change cache key on replacement', () => {
  const card = {url:'/api/media/file/card.webp',width:720,height:360,filesize:150}
  const image = {url:'/api/media/file/display.webp',width:1440,height:720,filesize:300,updatedAt:'2026-10-01',sizes:{card}}
  const get = (changes = {}) => cardImageURL({...image,sizes:{card:{...card,...changes}}},'https://site.invalid')
  const first = get()
  assert.match(first!,/^\/api\/media\/file\/card.webp\?v=\d+$/)
  image.updatedAt = '2026-10-02'
  assert.notEqual(get(),first)
  for (const changes of [{height:540},{filesize:300},{url:'/api/media/original/1'},{url:'https://outside.invalid/image.webp'}]) assert.equal(get(changes),undefined)
  image.updatedAt = ''
  assert.equal(get(),undefined)
})
