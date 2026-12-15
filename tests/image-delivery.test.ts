import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const config = readFileSync('next.config.mjs', 'utf8')
const card = readFileSync('src/components/product-card-image.tsx', 'utf8')
const detail = readFileSync('src/components/pages/catalog-pages.tsx', 'utf8')

test('B05：图片按现代格式与长期缓存交付', () => {
  assert.match(config, /formats: \['image\/avif', 'image\/webp'\]/)
  assert.match(config, /minimumCacheTTL: 31536000/)
  assert.match(config, /localPatterns: \[\{ pathname: '\/\*\*' \}\]/)
})

test('B05：卡片图给出响应式 sizes，首屏图才预加载', () => {
  assert.match(card, /export function ProductCardImage\(/)
  assert.match(card, /sizes=\{sizes\}/)
  assert.match(card, /preload=\{priority\}/)
  // 默认不预加载：只有显式传 priority 的调用点才会阻止懒加载。
  const lazyCards = [...card.matchAll(/priority = (true|false)/g)].map(match => match[1])
  assert.deepEqual(lazyCards, ['false'])
  assert.match(detail, /priority sizes="\(max-width:700px\) 100vw, 50vw"/)
})

test('B05：失败回退保留占位说明而不是破图', () => {
  assert.match(card, /onError=\{\(\) => setFailedSource\(src\)\}/)
  assert.match(card, /product-image-placeholder/)
  assert.match(card, /ImageOff/)
})
