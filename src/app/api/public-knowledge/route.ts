import { connection, NextResponse } from 'next/server'


/**
 * Public knowledge lookup. It deliberately filters on visibility=public even
 * though the collection access layer already does so, and returns only fields
 * that are safe for anonymous readers.
 */
export async function GET(request: Request) {
  await connection()
  if (!process.env.DATABASE_URL) return NextResponse.json({ error: '知识库暂时不可用。' }, { status: 503 })
  const url = new URL(request.url)
  const q = (url.searchParams.get('q') || '').trim().slice(0, 100)
  const limit = Math.min(Math.max(Number(url.searchParams.get('limit')) || 8, 1), 20)
  try {
    const { getPayload } = await import('payload')
    const config = await import('@payload-config')
    const payload = await getPayload({ config: config.default })
    const result = await payload.find({
      collection: 'knowledge',
      where: {
        and: [
          { visibility: { equals: 'public' } },
          ...(q ? [{ or: [{ title: { like: q } }, { summary: { like: q } }] }] : []),
        ],
      },
      limit,
      depth: 0,
      overrideAccess: false,
      select: { title: true, summary: true, category: true, updatedAt: true },
    })
    return NextResponse.json({
      docs: result.docs.map(doc => ({ title: doc.title, summary: doc.summary, category: doc.category, updatedAt: doc.updatedAt })),
      total: result.totalDocs,
      note: '仅返回公开知识条目；内部与保密资料不会出现在此接口。',
    })
  } catch {
    return NextResponse.json({ error: '知识库暂时不可用。' }, { status: 503 })
  }
}
