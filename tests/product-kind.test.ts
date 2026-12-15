import { test } from 'node:test'
import assert from 'node:assert/strict'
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

const software = { slug: 'platform', title: '管理平台', category: 'digital-platforms', model: '软件平台', parameters: [{ label: '部署方式', value: '微信公众号' }] }
const hardware = { slug: 'instrument', title: '分析仪', category: 'in-situ', model: 'STD-900', productKind: 'hardware' }

test('explicit product kind wins and legacy category fallback still works', () => {
  assert.equal(productKindOf(software as never), 'software')
  assert.equal(isSoftwareProduct(software as never), true)
  assert.equal(productKindOf(hardware as never), 'hardware')
  assert.equal(isSoftwareProduct(hardware as never), false)
  assert.equal(productKindOf({ slug: 'x', category: 'walk' } as never), 'hardware')
  assert.equal(productKindOf({ slug: 'y', category: 'rapid-testing' } as never), 'hardware')
  assert.equal(productKindOf({ slug: 'z', category: undefined } as never), 'hardware')
  assert.equal(productKindOf({ slug: 'w', category: 'digital-platforms', productKind: 'service' } as never), 'service')
})

test('software records hide the placeholder model but hardware keeps its registered model', () => {
  assert.equal(modelOf(software as never), null)
  const shown = displayModel(software as never)
  assert.ok(shown.startsWith('软件平台 · '))
  assert.ok(!shown.includes('V1') && !shown.includes('V2'))
  assert.equal(modelOf(hardware as never), 'STD-900')
  assert.ok(displayModel(hardware as never).includes('STD-900'))
  assert.ok(displayModel(software as never, 'en').startsWith('Software platform · '))
})

test('deployment comes from real parameters and never invents a version', () => {
  assert.match(deploymentOf(software as never), /微信公众号/)
  assert.equal(deploymentOf({ slug: 'device', category: 'digital-platforms' } as never), '部署方式按项目确认')
  assert.equal(softwareVersionOf(software as never), null)
  assert.equal(softwareVersionOf({ ...software, softwareVersion: ' V2.3.1 ' } as never), 'V2.3.1')
})

test('software is excluded from hardware parameter comparison', () => {
  assert.equal(compareWithHardware(software as never), false)
  assert.equal(compareWithHardware(hardware as never), true)
  assert.match(softwareDisclosure('zh'), /没有硬件型号与版本号/)
  assert.match(softwareDisclosure('en'), /no hardware model or version label/)
})
