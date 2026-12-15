import assert from 'node:assert/strict'
import test from 'node:test'
import { describeAdminFailure } from '../src/lib/admin-error-messages'

test('断网提示保留输入并说明重试不会重复', () => {
  const failure = describeAdminFailure({ offline: true })
  assert.equal(failure.kind, 'offline')
  assert.match(failure.title, /网络/)
  assert.match(failure.next, /不会生成重复记录/)
})

test('登录过期、无权限、冲突、文件过大分别给出下一步', () => {
  assert.equal(describeAdminFailure({ status: 401 }).kind, 'expired')
  assert.match(describeAdminFailure({ status: 401 }).next, /重新登录/)
  assert.equal(describeAdminFailure({ status: 403 }).kind, 'forbidden')
  assert.match(describeAdminFailure({ status: 403 }).next, /管理员|草稿/)
  assert.equal(describeAdminFailure({ status: 409 }).kind, 'conflict')
  assert.match(describeAdminFailure({ status: 409 }).next, /刷新/)
  const large = describeAdminFailure({ status: 413, message: '单个文件不能超过 15 MB，请压缩后再上传。' })
  assert.equal(large.kind, 'too-large')
  assert.match(large.detail, /15 MB/)
  assert.match(large.next, /WebP|压缩/)
})

test('校验失败展示服务端信息，5xx 不泄露堆栈', () => {
  const invalid = describeAdminFailure({ status: 400, message: '发布产品前，请填写型号。' })
  assert.equal(invalid.kind, 'validation')
  assert.equal(invalid.detail, '发布产品前，请填写型号。')
  assert.match(invalid.next, /补全/)

  const server = describeAdminFailure({ status: 500, message: 'Error: connect ECONNREFUSED 127.0.0.1:5432' })
  assert.equal(server.kind, 'server')
  assert.doesNotMatch(`${server.title}${server.detail}${server.next}`, /ECONNREFUSED|5432|at .*\.ts/)
})

test('未知状态也有可执行提示', () => {
  const unknown = describeAdminFailure({})
  assert.equal(unknown.kind, 'unknown')
  assert.ok(unknown.next.length > 0)
})
