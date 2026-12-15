import assert from 'node:assert/strict'
import test from 'node:test'
import {
  conflictedDrafts, documentPath, draftVersions, markConflict, recordSavedVersion, releaseConflict,
  shouldBlockAutosave, versionFromResponse, versionHeader,
} from '../src/lib/draft-version'

test('同一份稿件去掉查询参数后是同一个版本槽位', () => {
  assert.equal(documentPath(new URL('http://127.0.0.1:3399/api/products/12?draft=true&autosave=true')), '/api/products/12')
})

test('保存响应里的新版本会被记录，并解除冲突', () => {
  const path = '/api/products/1'
  assert.equal(versionFromResponse({ doc: { updatedAt: '2026-05-01T00:00:00.000Z' } }), '2026-05-01T00:00:00.000Z')
  assert.equal(versionFromResponse({ updatedAt: '2026-05-02T00:00:00.000Z' }), '2026-05-02T00:00:00.000Z')
  assert.equal(versionFromResponse({ message: 'ok' }), null)
  assert.equal(versionFromResponse(null), null)
  markConflict(path)
  assert.equal(conflictedDrafts.has(path), true)
  recordSavedVersion(path, { doc: { updatedAt: '2026-05-03T00:00:00.000Z' } })
  assert.equal(conflictedDrafts.has(path), false)
  assert.equal(draftVersions.get(path), '2026-05-03T00:00:00.000Z')
})

test('只有知道版本号的内容保存才附带版本头', () => {
  const path = '/api/articles/7'
  assert.equal(versionHeader(path, 'PATCH'), undefined)
  draftVersions.set(path, '2026-05-01T00:00:00.000Z')
  assert.equal(versionHeader(path, 'PATCH'), '2026-05-01T00:00:00.000Z')
  assert.equal(versionHeader(path, 'POST'), '2026-05-01T00:00:00.000Z')
  assert.equal(versionHeader(path, 'GET'), undefined)
})

test('冲突期间自动保存被拦截，确认后才放行', () => {
  const path = '/api/solutions/3'
  draftVersions.set(path, '2026-05-01T00:00:00.000Z')
  assert.equal(shouldBlockAutosave(path, true), false)
  markConflict(path)
  assert.equal(shouldBlockAutosave(path, true), true)
  // 手动保存仍带旧版本号，服务器会再次拒绝而不是无提示覆盖。
  assert.equal(versionHeader(path, 'PATCH'), '2026-05-01T00:00:00.000Z')
  releaseConflict(path, '2026-05-04T00:00:00.000Z')
  assert.equal(shouldBlockAutosave(path, true), false)
  assert.equal(versionHeader(path, 'PATCH'), '2026-05-04T00:00:00.000Z')
})
