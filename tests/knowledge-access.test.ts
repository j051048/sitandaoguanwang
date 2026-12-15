import assert from 'node:assert/strict'
import test from 'node:test'
import { Knowledge } from '../src/cms/operations'

const update = Knowledge.access?.update as (args: { req: { user: { role: string } | null } }) => unknown
const beforeValidate = Knowledge.hooks?.beforeValidate?.[0] as (args: { data: Record<string, unknown>; originalDoc?: Record<string, unknown> | null; req: { user: { role: string } | null }; operation: 'create' | 'update' }) => unknown

test('non-admin knowledge updates cannot scope to confidential records', () => {
  assert.deepEqual(update({ req: { user: { role: 'reviewer' } } }), { visibility: { in: ['public', 'internal'] } })
  assert.deepEqual(update({ req: { user: { role: 'editor' } } }), false)
  assert.equal(update({ req: { user: { role: 'admin' } } }), true)
  assert.equal(update({ req: { user: null } }), false)
})

test('only administrators can create confidential knowledge or lower its classification', () => {
  assert.throws(() => beforeValidate({ data: { visibility: 'confidential' }, req: { user: { role: 'reviewer' } }, operation: 'create' }), /只有管理员/)
  assert.throws(() => beforeValidate({ data: { visibility: 'public' }, originalDoc: { visibility: 'confidential' }, req: { user: { role: 'reviewer' } }, operation: 'update' }), /只有管理员/)
  assert.doesNotThrow(() => beforeValidate({ data: { visibility: 'confidential' }, req: { user: { role: 'admin' } }, operation: 'create' }))
})

test('confidential knowledge bodies are never returned to non-admins', () => {
  const body = Knowledge.fields.find(field => 'name' in field && field.name === 'body') as { access: { read: (args: { req: { user: { role: string } | null }; doc: { visibility: string } }) => boolean } }
  assert.equal(body.access.read({ req: { user: { role: 'reviewer' } }, doc: { visibility: 'confidential' } }), false)
  assert.equal(body.access.read({ req: { user: { role: 'admin' } }, doc: { visibility: 'confidential' } }), true)
  assert.equal(body.access.read({ req: { user: null }, doc: { visibility: 'public' } }), false)
})
