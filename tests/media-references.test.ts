import assert from 'node:assert/strict'
import test from 'node:test'
import { assertMediaDeletable, describeMediaReferences, findMediaReferences } from '../src/lib/media-references'

type Found = { collection: string; where: unknown; draft?: boolean; docs: { id: number; title?: string }[] }

function fakePayload(found: Found[], calls: Found[] = []) {
  return {
    async findVersions() { return { docs: [] } },
    async find(input: { collection: string; where: unknown; draft?: boolean }) {
      calls.push({ ...input, docs: [] })
      const match = found.find(item => item.collection === input.collection)
      return { docs: match?.docs ?? [], totalDocs: match?.docs.length ?? 0 }
    },
  }
}

test('media references are searched in drafts and published content of every content collection', async () => {
  const calls: Found[] = []
  const payload = fakePayload([{ collection: 'products', where: {}, docs: [{ id: 7, title: 'FD-F1150 一体机' }] }], calls)
  const references = await findMediaReferences(42, payload as never)
  assert.deepEqual(references, [{ collection: 'products', label: '产品', id: 7, title: 'FD-F1150 一体机' }])
  assert.equal(calls.length, 6)
  assert.ok(calls.every(call => call.draft === false))
  const where = calls[0].where as { or: unknown[] }
  assert.deepEqual(where.or, [{ image: { equals: 42 } }])
  const cases = calls.find(call => call.collection === 'cases')?.where as { or: unknown[] } | undefined
  assert.deepEqual(cases?.or, [{ image: { equals: 42 } }, { 'gallery.image': { in: [42] } }])
  const resources = calls.find(call => call.collection === 'resources')?.where as { or: unknown[] } | undefined
  assert.deepEqual(resources?.or, [{ file: { equals: 42 } }])
})

test('a cover retained only in history is protected and counted once per article', async () => {
  const payload = {
    ...fakePayload([]),
    async findVersions({ collection, where }: { collection: string; where: unknown }) {
      if (collection !== 'articles') return { docs: [] }
      assert.deepEqual(where, { or: [{ 'version.image': { equals: 42 } }] })
      return { docs: [1, 2].map(id => ({ id, parent: 8, version: { title: '旧封面' } })) }
    },
  }
  await assert.rejects(assertMediaDeletable(42, payload as never), /旧封面.*1 处/)
})

test('the delete guard explains where the media is still used', async () => {
  const payload = fakePayload([
    { collection: 'products', where: {}, docs: [{ id: 1, title: '产品甲' }] },
    { collection: 'solutions', where: {}, docs: [{ id: 2, title: '方案乙' }] },
  ])
  const references = await findMediaReferences(9, payload as never)
  assert.equal(references.length, 2)
  const message = describeMediaReferences(references)
  assert.match(message, /产品甲/)
  assert.match(message, /方案乙/)
  assert.match(message, /2 处/)
})

test('a referenced media document cannot be deleted, an unreferenced one can', async () => {
  const referenced = fakePayload([{ collection: 'articles', where: {}, docs: [{ id: 3, title: '新闻丙' }] }])
  await assert.rejects(assertMediaDeletable(5, referenced as never), error => {
    assert.equal((error as { status?: number }).status, 409)
    assert.match((error as Error).message, /新闻丙/)
    return true
  })
  const free = fakePayload([])
  await assert.doesNotReject(assertMediaDeletable(5, free as never))
})

test('duplicate copies with the same title still count as separate references', async () => {
  const payload = fakePayload([{ collection: 'cases', where: {}, docs: [{ id: 1, title: '案例' }, { id: 2, title: '案例' }] }])
  const references = await findMediaReferences(1, payload as never)
  assert.equal(references.length, 2)
  assert.match(describeMediaReferences(references), /2 处/)
})
