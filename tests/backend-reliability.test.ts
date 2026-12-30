import assert from 'node:assert/strict'
import test from 'node:test'
import { createDatabaseProbe } from '../src/lib/database-probe'
import { loadPublishedData } from '../src/lib/catalog-policy'
import { inquiryConfigured, trustedClientIP } from '../src/lib/inquiry-config'
import { deliverInquiryNotification, withNotificationLock, type NotificationLockClient } from '../src/lib/inquiry-notifications'
import type { Inquiry } from '../src/payload-types'
import { mediaURL } from '../src/lib/media-url'

test('database reconnects after failed probe and shares only concurrent probes', async () => {
  let now = 1000
  let calls = 0
  let reachable = false
  const db = createDatabaseProbe(async () => { calls++; return reachable }, () => now, 30)
  assert.deepEqual(await Promise.all([db.usable('postgres://db'), db.usable('postgres://db')]), [false, false])
  assert.equal(calls, 1)
  reachable = true
  assert.equal(await db.usable('postgres://db'), false)
  now += 31
  assert.equal(await db.usable('postgres://db'), true)
  assert.equal(calls, 2)
  db.markUnavailable()
  assert.equal(await db.usable('postgres://db'), false)
  now += 31
  assert.equal(await db.usable('postgres://db'), true)
  assert.equal(calls, 3)
})

test('published empty collections and database outages never resurrect seeds', async () => {
  const base = { configured: true, usable: async () => true, load: async () => ({ products: [] as string[] }), seeds: () => ({ products: ['withdrawn'] }), empty: () => ({ products: [] as string[] }), onFailure() {} }
  assert.deepEqual(await loadPublishedData(base), { products: [], status: 'live' })
  assert.deepEqual(await loadPublishedData({ ...base, usable: async () => false }), { products: [], status: 'unavailable' })
  assert.deepEqual(await loadPublishedData({ ...base, load: async () => { throw new Error('offline') } }), { products: [], status: 'unavailable' })
  assert.deepEqual(await loadPublishedData({ ...base, configured: false }), { products: ['withdrawn'], status: 'static' })
  assert.deepEqual(await loadPublishedData({ ...base, fallback: true, usable: async () => false }), { products: ['withdrawn'], status: 'static' })
  assert.deepEqual(await loadPublishedData({ ...base, fallback: true, load: async () => { throw new Error('offline') } }), { products: ['withdrawn'], status: 'static' })
})

test('replacing a media file changes its cached public URL without losing query or hash', () => {
  const first = mediaURL({ url: '/api/media/file/example.webp?download=1#preview', updatedAt: '2026-09-01T00:00:00Z' })
  const next = mediaURL({ url: '/api/media/file/example.webp?download=1#preview', updatedAt: '2026-09-02T00:00:00Z' })
  assert.notEqual(first, next)
  assert.match(next!, /^\/api\/media\/file\/example.webp\?download=1&v=\d+#preview$/)
  assert.equal(mediaURL(42), undefined)
  assert.equal(mediaURL({ url: '/file.pdf' }), '/file.pdf')
})

test('production inquiries require configured, single-address trusted ingress', () => {
  const production = { NODE_ENV: 'production', DATABASE_URL: 'postgres://db', PAYLOAD_SECRET: 'secret' }
  assert.equal(inquiryConfigured(production), false)
  assert.throws(() => trustedClientIP(new Headers({ 'x-forwarded-for': '192.0.2.1' }), production))
  const trusted = { ...production, INQUIRY_TRUSTED_PROXY_HEADER: 'x-real-ip' }
  assert.equal(inquiryConfigured(trusted), true)
  assert.equal(inquiryConfigured({ ...trusted, PAYLOAD_SECRET: '' }), false)
  assert.equal(inquiryConfigured({ ...trusted, DATABASE_URL: '' }), false)
  assert.equal(trustedClientIP(new Headers({ 'x-real-ip': '192.0.2.1', 'x-forwarded-for': '203.0.113.1' }), trusted), '192.0.2.1')
  assert.notEqual(trustedClientIP(new Headers({ 'x-real-ip': '192.0.2.1' }), trusted), trustedClientIP(new Headers({ 'x-real-ip': '192.0.2.2' }), trusted))
  assert.throws(() => trustedClientIP(new Headers({ 'x-real-ip': '192.0.2.1, 203.0.113.1' }), trusted))
  assert.throws(() => trustedClientIP(new Headers(), trusted))
  assert.equal(trustedClientIP(new Headers({ 'x-real-ip': '2001:0db8:0:0:0:0:0:1' }), trusted), '2001:db8::1')
  assert.equal(trustedClientIP(new Headers({ 'x-real-ip': '::ffff:192.0.2.1' }), trusted), '192.0.2.1')
  assert.equal(trustedClientIP(new Headers({ 'x-forwarded-for': '203.0.113.1' }), { NODE_ENV: 'development' }), '127.0.0.1')
  assert.equal(trustedClientIP(new Headers({ 'x-vercel-forwarded-for': '192.0.2.3', 'x-real-ip': '192.0.2.99' }), { ...trusted, VERCEL: '1' }), '192.0.2.3')
})

function inquiryState() {
  return { id: 42, reference: 'ZHZ-TEST', notificationStatus: 'pending', notificationAttempts: 0 } as Inquiry
}

test('notifications persist attempts before send, retry failure, and skip sent records', async () => {
  let state = inquiryState()
  let sends = 0
  const options = {
    enabled: true,
    latest: async () => ({ ...state }),
    save: async (data: Pick<Inquiry, 'notificationStatus' | 'notificationAttempts'>) => { state = { ...state, ...data } },
    send: async () => { sends++; assert.equal(state.notificationAttempts, sends); if (sends === 1) throw new Error('timeout') },
  }
  assert.equal(await deliverInquiryNotification(options), 'failed')
  assert.equal(state.notificationStatus, 'failed')
  assert.equal(await deliverInquiryNotification(options), 'sent')
  assert.equal(await deliverInquiryNotification(options), 'skipped')
  assert.equal(sends, 2)
  state = { ...state, notificationStatus: 'failed', notificationAttempts: 5 }
  assert.equal(await deliverInquiryNotification(options), 'exhausted')
  assert.equal(sends, 2)
  state = inquiryState()
  assert.equal(await deliverInquiryNotification({ ...options, enabled: false }), 'disabled')
  assert.equal(state.notificationAttempts, 0)
})

test('notification lock suppresses concurrent immediate/cron delivery and releases on exceptions', async () => {
  let locked = false
  let releases = 0
  const client = (): NotificationLockClient => {
    let owns = false
    return {
      async query(sql) {
        if (sql.includes('pg_try_advisory')) {
          owns = !locked
          if (owns) locked = true
          return { rows: [{ locked: owns }] }
        }
        if (sql === 'ROLLBACK' && owns) locked = false
        return { rows: [] }
      },
      release() { releases++ },
    }
  }
  let finish: () => void = () => {}
  let began: () => void = () => {}
  const started = new Promise<void>(resolve => { began = resolve })
  const waiting = new Promise<void>(resolve => { finish = resolve })
  const first = withNotificationLock(client(), 42, async () => { began(); await waiting; return 'sent' })
  await started
  assert.equal(await withNotificationLock(client(), 42, async () => { throw new Error('must not send twice') }), 'busy')
  finish()
  assert.equal(await first, 'sent')
  await assert.rejects(withNotificationLock(client(), 42, async () => { throw new Error('database failure') }))
  assert.equal(locked, false)
  assert.equal(releases, 3)
})
