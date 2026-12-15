import { test } from 'node:test'
import assert from 'node:assert/strict'
import { alertOnce, logEvent, logRecovered, resetAlerts, sanitizeFields } from '../src/lib/operational-log'
import { minutesSince, versionOf } from '../src/lib/diagnostics'

test('structured log lines carry level, event and time but drop sensitive fields', () => {
  const line = logEvent('warn', 'notification_backlog', { pending: 25, contact: '13800000000', body: '客户原文', note: 'ok' }, new Date('2026-12-13T01:00:00Z'))
  const parsed = JSON.parse(line) as Record<string, unknown>
  assert.equal(parsed.level, 'warn')
  assert.equal(parsed.event, 'notification_backlog')
  assert.equal(parsed.time, '2026-12-13T01:00:00.000Z')
  assert.equal(parsed.pending, 25)
  assert.equal(parsed.note, 'ok')
  assert.equal('contact' in parsed, false)
  assert.equal('body' in parsed, false)
})

test('long free text is truncated instead of leaking whole payloads', () => {
  const clean = sanitizeFields({ route: 'x'.repeat(500), token: 'secret' })
  assert.equal(String(clean.route).length <= 201, true)
  assert.equal('token' in clean, false)
})

test('same alert is suppressed inside the cooldown and re-armed after it', () => {
  resetAlerts()
  const events: string[] = []
  const sink = (level: string, event: string) => { events.push(`${level}:${event}`) }
  const options = { event: 'notification_backlog', cooldownMs: 60_000, sink, now: 1000 }
  assert.equal(alertOnce('backlog', options), true)
  assert.equal(alertOnce('backlog', { ...options, now: 1000 + 59_000 }), false)
  assert.equal(alertOnce('backlog', { ...options, now: 1000 + 60_001 }), true)
  assert.deepEqual(events, ['warn:notification_backlog', 'warn:notification_backlog'])
})

test('recovery only logs when something was actually alerted', () => {
  resetAlerts()
  const events: string[] = []
  const sink = (level: string, event: string) => { events.push(`${level}:${event}`) }
  assert.equal(logRecovered('never-alerted', 'notification_recovered', {}, sink), false)
  alertOnce('backlog', { event: 'notification_backlog', sink, now: 1 })
  assert.equal(logRecovered('backlog', 'notification_recovered', {}, sink), true)
  assert.deepEqual(events, ['warn:notification_backlog', 'info:notification_recovered'])
})

test('diagnostic helpers report minutes and a stable version label', () => {
  assert.equal(minutesSince(null), null)
  assert.equal(minutesSince('not-a-date'), null)
  assert.equal(minutesSince(new Date(Date.now() - 90_000)), 2)
  assert.equal(versionOf({} as NodeJS.ProcessEnv), 'unknown')
  assert.equal(versionOf({ GIT_COMMIT_SHA: 'abcdef0123456789' } as unknown as NodeJS.ProcessEnv), 'abcdef012345')
})
