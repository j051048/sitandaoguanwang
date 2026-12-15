import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  compareWithHardware,
  deploymentOf,
  displayModel,
  isSoftwareProduct,
  modelOf,
  productKindOf,
  softwareDisclosure,
  softwareVersionOf,
} from '../src/lib/product-kind'

const products = JSON.parse(readFileSync(new URL('../src/data/products.json', import.meta.url), 'utf8')) as Array<Record<string, unknown>>
const software = products.filter((product) => product.productKind === 'software')
const hardware = products.filter((product) => product.productKind === 'hardware')

test('the eight platform records are software and the rest stay hardware', () => {
  assert.equal(software.length, 8)
  assert.equal(hardware.length, 33)
  for (const product of software) {
    assert.equal(product.category, 'digital-platforms')
    assert.equal(productKindOf(product as never), 'software')
    assert.equal(isSoftwareProduct(product as never), true)
  }
  for (const product of hardware) {
    assert.equal(productKindOf(product as never), 'hardware')
    assert.equal(isSoftwareProduct(product as never), false)
  }
})

test('software records hide the placeholder model but hardware keeps its registered model', () => {
  for (const product of software) {
    assert.equal(product.model, '软件平台')
    assert.equal(modelOf(product as never), null, `${product.slug} must not expose a fake model`)
    const shown = displayModel(product as never)
    assert.ok(shown.startsWith('软件平台 · '))
    assert.ok(!shown.includes('V1') && !shown.includes('V2'))
  }
  const scc = hardware.find((product) => product.slug === 'efd-f1150')!
  assert.equal(modelOf(scc as never), 'FD-F1150')
  assert.ok(displayModel(scc as never).includes('FD-F1150'))
})

test('deployment comes from real parameters and never invents a version', () => {
  const farm = products.find((product) => product.slug === 'farm-records')!
  assert.match(deploymentOf(farm as never), /微信公众号/)
  const device = products.find((product) => product.slug === 'device-data-platform')!
  assert.equal(deploymentOf(device as never), '部署方式按项目确认')
  for (const product of software) assert.equal(softwareVersionOf(product as never), null)
  assert.equal(softwareVersionOf({ ...software[0], softwareVersion: ' V2.3.1 ' } as never), 'V2.3.1')
})

test('software is excluded from hardware parameter comparison', () => {
  assert.equal(compareWithHardware(software[0] as never), false)
  assert.equal(compareWithHardware(hardware[0] as never), true)
  assert.match(softwareDisclosure('zh'), /没有硬件型号与版本号/)
  assert.match(softwareDisclosure('en'), /no hardware model or version label/)
})

test('legacy records without an explicit kind fall back to the category rule', () => {
  assert.equal(productKindOf({ slug: 'x', category: 'digital-platforms' } as never), 'software')
  assert.equal(productKindOf({ slug: 'y', category: 'rapid-testing' } as never), 'hardware')
  assert.equal(productKindOf({ slug: 'z', category: undefined } as never), 'hardware')
  assert.equal(productKindOf({ slug: 'w', category: 'digital-platforms', productKind: 'service' } as never), 'service')
})
