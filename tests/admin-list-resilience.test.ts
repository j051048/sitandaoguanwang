import assert from 'node:assert/strict'
import test from 'node:test'
import type { Payload } from 'payload'

import { installAdminListResilience } from '../src/cms/list-resilience'

type LoggedError = { err?: unknown; msg?: string }

function fakePayload(error: Error) {
  const logged: LoggedError[] = []
  const payload = {
    find: async (_args?: unknown) => {
      throw error
    },
    logger: {
      error: (entry: LoggedError) => {
        logged.push(entry)
      },
    },
  }

  return { payload, logged }
}

function install(payload: { find: unknown; logger: unknown }) {
  installAdminListResilience(payload as unknown as Payload)
}

test('admin list failure is converted into an empty page with a support code', async () => {
  const { payload, logged } = fakePayload(new Error('column "_articles_v.version_title" does not exist'))
  install(payload)

  const result = (await payload.find({
    collection: 'articles',
    draft: true,
    includeLockStatus: true,
    limit: 10,
    page: 1,
    req: { user: { id: 1 } },
  })) as unknown as {
    docs: unknown[]
    totalDocs: number
    totalPages: number
    page: number
    limit: number
    __listLoadError?: { code: string; message: string; at: string }
  }

  assert.deepEqual(result.docs, [])
  assert.equal(result.totalDocs, 0)
  assert.equal(result.totalPages, 0)
  assert.equal(result.page, 1)
  assert.equal(result.limit, 10)
  assert.match(result.__listLoadError?.code ?? '', /^[0-9A-F]{8}$/)
  assert.match(result.__listLoadError?.message ?? '', /version_title/)
  assert.ok(result.__listLoadError?.at)
  assert.equal(logged.length, 1)
  assert.match(String(logged[0]?.msg), /错误编号/)
})

test('public and REST queries still fail loudly', async () => {
  const { payload } = fakePayload(new Error('connection terminated'))
  install(payload)

  await assert.rejects(
    payload.find({ collection: 'articles', limit: 10 }) as Promise<unknown>,
    /connection terminated/,
  )
  await assert.rejects(
    payload.find({ collection: 'articles', draft: true, limit: 10 }) as Promise<unknown>,
    /connection terminated/,
  )
})

test('background collections outside the admin allow-list still fail loudly', async () => {
  const { payload } = fakePayload(new Error('boom'))
  install(payload)

  await assert.rejects(
    payload.find({
      collection: 'payload-migrations',
      draft: true,
      includeLockStatus: true,
      req: { user: { id: 1 } },
    }) as Promise<unknown>,
    /boom/,
  )
})

test('installing twice keeps a single wrapper', async () => {
  const { payload, logged } = fakePayload(new Error('still broken'))
  install(payload)
  install(payload)

  const result = (await payload.find({
    collection: 'media',
    draft: true,
    includeLockStatus: true,
    req: { user: { id: 1 } },
  })) as unknown as { __listLoadError?: unknown }

  assert.ok(result.__listLoadError)
  assert.equal(logged.length, 1)
})
