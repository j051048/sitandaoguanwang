import { measureRequest, sharedPool, signal, record } from '@/lib/runtime-metrics'
import { NextResponse } from 'next/server'
import { timingSafeEqual } from 'node:crypto'
import { type PoolClient } from 'pg'
import { getPayload } from 'payload'
import config from '@payload-config'

import { scheduledPublishingEnabled } from '@/lib/scheduling'
import { PUBLISH_COLLECTIONS } from '@/lib/publish-collections'
import { withCronLock } from '@/lib/cron-locks'

export const maxDuration = 60

const COLLECTIONS = PUBLISH_COLLECTIONS

function authorized(request: Request) {
  const secret = process.env.CRON_SECRET
  if (!secret) return false
  const header = request.headers.get('authorization') || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : ''
  const expected = Buffer.from(secret)
  const actual = Buffer.from(token)
  return expected.length === actual.length && timingSafeEqual(expected, actual)
}

export async function GET(request: Request) {
  return measureRequest('cron_publish', () => handle(request))
}

async function handle(request: Request) {
  if (!authorized(request)) return NextResponse.json({ error: '未授权' }, { status: 401 })
  if (!scheduledPublishingEnabled()) {
    return NextResponse.json({ error: '定时发布未启用', enabled: false }, { status: 503 })
  }
  const payload = await getPayload({ config })
  const pool = sharedPool('cron')
  let client: PoolClient | undefined
  try { client = await pool.connect() } catch {
    return NextResponse.json({ error: '数据库不可用' }, { status: 503 })
  }
  if (!client) return NextResponse.json({ error: '数据库不可用' }, { status: 503 })
  const now = new Date().toISOString()
  try {
    // Publish runs hold their own lock; never share a key with reminders or notifications.
    const started = performance.now()
    const outcome = await withCronLock(client, 'publish', async () => {
      const published: { collection: string; id: number | string; title: string }[] = []
      const failed: { collection: string; id: number | string; error: string }[] = []
      for (const collection of COLLECTIONS) {
        const due = await payload.find({
          collection, where: { and: [{ _status: { equals: 'draft' } }, { publishAt: { less_than_equal: now } }] },
          sort: 'publishAt', limit: 10, depth: 0, draft: true, overrideAccess: true,
        })
        for (const doc of due.docs) {
          try {
            await payload.update({
              collection, id: doc.id, draft: false, overrideAccess: true,
              context: { scheduledPublish: true, scheduleVersion: doc.updatedAt },
              data: { _status: 'published', publishAt: null, lastPublishError: null },
            })
            published.push({ collection, id: doc.id, title: String(doc.title || doc.id) })
          } catch (error) {
            const err = error as { status?: number; message?: string; data?: { errors?: { message?: string }[] } }
            const message = (err.data?.errors?.[0]?.message || (err.status && err.status < 500 ? err.message : '') || '发布未完成，请核对稿件或联系管理员。').slice(0, 400)
            if (err.status === 409) { failed.push({ collection, id: doc.id, error: message }); continue }
            const attempts = Number(doc.publishAttempts || 0) + 1
            failed.push({ collection, id: doc.id, error: message })
            await payload.update({
              collection, id: doc.id, draft: true, overrideAccess: true, context: { scheduledFailure: true, scheduleVersion: doc.updatedAt },
              data: {
                publishAttempts: attempts,
                lastPublishError: message,
                ...(attempts >= 5 ? { publishAt: null } : {}),
              },
            }).catch(() => console.error('[publish] 失败计数写入失败'))
          }
        }
      }
      return { published, failed }
    })
    if (!outcome.ran) return NextResponse.json({ processed: 0, published: [], failed: [], busy: true })
    const hasFailures = outcome.value.failed.length > 0
    record('schedule.publish', performance.now()-started, hasFailures ? 'task' : undefined)
    signal('schedule_publish',hasFailures)
    const { published, failed } = outcome.value
    return NextResponse.json({ processed: published.length + failed.length, published, failed })
  } catch {
    return NextResponse.json({ error: '发布调度失败' }, { status: 503 })
  }
}
