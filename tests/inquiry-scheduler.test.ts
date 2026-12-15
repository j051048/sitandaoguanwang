import assert from 'node:assert/strict'
import test from 'node:test'
import { startNotificationScheduler } from '../scripts/notification-scheduler.mjs'

test('自托管自动调度咨询重试和回访，停机或未配置渠道时不再发送', async t => {
  t.mock.timers.enable({ apis: ['setTimeout', 'setInterval'] })
  const calls: string[] = []
  const requests: RequestInit[] = []
  t.mock.method(globalThis, 'fetch', async (url: URL, options: RequestInit) => {
    calls.push(url.pathname)
    requests.push(options)
    return new Response('{}')
  })
  const origin = 'http://127.0.0.1:3398'
  const env: NodeJS.ProcessEnv = { NODE_ENV: 'test', CRON_SECRET: 'local-only', INQUIRY_WEBHOOK_URL: origin }
  const stop = startNotificationScheduler(origin, env)
  const expected = ['/api/cron/notifications', '/api/cron/follow-ups']
  t.mock.timers.tick(10_000)
  await Promise.resolve()
  assert.deepEqual(calls, expected)
  t.mock.timers.tick(110_000)
  await Promise.resolve()
  assert.deepEqual(calls, [...expected, ...expected])
  stop()
  const disabled = startNotificationScheduler(origin, { ...env, INQUIRY_WEBHOOK_URL: '' })
  t.mock.timers.tick(240_000)
  disabled()
  assert.equal(calls.length, 4)
  for (const options of requests) {
    assert.deepEqual(options.headers, { Authorization: 'Bearer local-only' })
    assert.equal(options.redirect, 'error')
  }
})
