import { measureRequest } from '@/lib/runtime-metrics'
import { pool } from '@/lib/inquiries'
import { NextResponse, type NextRequest } from 'next/server'
import config from '@payload-config'
import { getPayload, type Where } from 'payload'


const PAGE_SIZE = 20
const TABS = ['all', 'new', 'working', 'due', 'done'] as const
type Tab = typeof TABS[number]

const SEARCH_FIELDS = ['reference', 'name', 'contact', 'organization', 'subject', 'summary', 'message']

function searchWhere(query: string): Where | null {
  if (!query) return null
  return { or: SEARCH_FIELDS.map((field) => ({ [field]: { like: query } })) } as Where
}

function tabWhere(tab: Tab): Where | null {
  if (tab === 'new' || tab === 'working' || tab === 'done') return { status: { equals: tab } } as Where
  if (tab === 'due') {
    return {
      and: [
        { status: { in: ['new', 'working'] } },
        { or: [{ outcome: { not_equals: 'invalid' } }, { outcome: { exists: false } }] },
        { followUpAt: { less_than_equal: new Date().toISOString() } },
      ],
    }
  }
  return null
}

function merge(...parts: (Where | null)[]): Where | null {
  const list = parts.filter((part): part is Where => Boolean(part))
  if (list.length === 0) return null
  if (list.length === 1) return list[0]
  return { and: list }
}

export async function GET(request: NextRequest) {
  return measureRequest('admin_inquiries', () => handle(request))
}

async function handle(request: NextRequest) {
  const payload = await getPayload({ config })
  const auth = await payload.auth({ headers: request.headers })
  if (!auth.user) return NextResponse.json({ error: '请先登录后台。' }, { status: 401 })

  const params = request.nextUrl.searchParams
  const tabParam = params.get('tab') || 'all'
  const tab = (TABS as readonly string[]).includes(tabParam) ? tabParam as Tab : 'all'
  const query = (params.get('q') || '').trim().slice(0, 80)
  const requested = Number.parseInt(params.get('page') || '1', 10)
  const page = Number.isFinite(requested) ? Math.min(Math.max(requested, 1), 10_000) : 1
  const search = searchWhere(query)

  try {
    const base = { overrideAccess: false, user: auth.user } as const
    const where = merge(tabWhere(tab), search)
    const list = (page: number) => payload.find({
      collection: 'inquiries', where: where ?? {}, sort: '-id', depth: 0, limit: PAGE_SIZE, page,
      select: { reference: true, name: true, status: true, createdAt: true, contact: true, mode: true,
        deviceNote: true, scenario: true, subject: true, message: true, selectorBrief: true, summary: true },
      ...base,
    })
    const [requestedResult, allCount, newCount, workingCount, dueCount, doneCount] = await Promise.all([
      list(page),
      payload.count({ collection: 'inquiries', where: search ?? {}, ...base }),
      payload.count({ collection: 'inquiries', where: merge({ status: { equals: 'new' } }, search) ?? {}, ...base }),
      payload.count({ collection: 'inquiries', where: merge({ status: { equals: 'working' } }, search) ?? {}, ...base }),
      payload.count({ collection: 'inquiries', where: merge(tabWhere('due'), search) ?? {}, ...base }),
      payload.count({ collection: 'inquiries', where: merge({ status: { equals: 'done' } }, search) ?? {}, ...base }),
    ])

    const lastPage = Math.max(1, requestedResult.totalPages)
    const result = page > lastPage ? await list(lastPage) : requestedResult
    const contacts = Array.from(new Set(
      result.docs
        .map((doc) => String((doc as { contact?: unknown }).contact || '').trim().toLowerCase())
        .filter(Boolean),
    )).slice(0, PAGE_SIZE)

    const duplicates = new Map<string, number>()
    if (contacts.length > 0) {
      // Inquiry read access is staff-wide. Only count contacts on this authorized page.
      const related = await pool.query<{ key: string; count: number }>(
        `SELECT lower(btrim(contact)) AS key, count(*)::int AS count FROM inquiries
          WHERE lower(btrim(contact)) = ANY($1::text[]) GROUP BY 1`,
        [contacts],
      )
      for (const row of related.rows) duplicates.set(row.key, row.count)
    }

    return NextResponse.json({
      docs: result.docs.map(({ id, contact, reference, name, status, createdAt, mode, scenario, deviceNote, subject, message, selectorBrief, summary }) => ({
        id, reference, name, status, createdAt, mode, scenario,
        duplicateCount: Math.max(0, (duplicates.get(contact?.trim().toLowerCase() || '') ?? 1) - 1),
        deviceNote: deviceNote?.slice(0, 48),
        summary: (subject || message || selectorBrief || summary)?.slice(0, 48),
      })),
      totalDocs: result.totalDocs,
      totalPages: Math.max(1, result.totalPages),
      page: result.page,
      counts: {
        all: allCount.totalDocs,
        new: newCount.totalDocs,
        working: workingCount.totalDocs,
        due: dueCount.totalDocs,
        done: doneCount.totalDocs,
      },
    })
  } catch (cause) {
    console.error('[admin/inquiries] 列表读取失败', cause instanceof Error ? cause.message : cause)
    return NextResponse.json({ error: '咨询读取失败，请刷新重试。' }, { status: 500 })
  }
}
