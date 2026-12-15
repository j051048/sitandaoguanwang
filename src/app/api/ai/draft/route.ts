import { NextResponse } from 'next/server'
import { aiConfig, generateAiDraft } from '@/lib/ai-assistant'


const CATEGORIES = new Set(['company', 'technology', 'industry'])

export async function POST(request: Request) {
  const { getPayload } = await import('payload')
  const config = await import('@payload-config')
  const payload = await getPayload({ config: config.default })
  const auth = await payload.auth({ headers: request.headers })
  if (!auth.user) return NextResponse.json({ error: '请先登录后台。' }, { status: 401 })
  if (!['admin', 'reviewer', 'editor'].includes(String(auth.user.role))) {
    return NextResponse.json({ error: '当前账号没有内容编辑权限。' }, { status: 403 })
  }

  const ai = aiConfig()
  if (!ai.enabled) {
    return NextResponse.json({
      error: '智能写稿助手目前暂未开通。',
      missing: ai.missing,
      note: '暂未接入大模型服务；平时可直接手动起草并发布新闻，不受影响。',
    }, { status: 503 })
  }

  let body: { prompt?: unknown; category?: unknown }
  try { body = await request.json() as typeof body } catch { return NextResponse.json({ error: '请求格式不正确。' }, { status: 400 }) }
  const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : ''
  const category = typeof body.category === 'string' && CATEGORIES.has(body.category) ? body.category : 'company'
  if (prompt.length < 10 || prompt.length > 1000) return NextResponse.json({ error: '写作要求需为 10–1000 字。' }, { status: 400 })

  const knowledge = await payload.find({
    collection: 'knowledge',
    where: {
      and: [
        { visibility: { in: ['public', 'internal'] } },
        { aiUse: { equals: true } },
      ],
    },
    limit: 6,
    depth: 0,
    overrideAccess: false,
    user: auth.user,
  })
  const context = knowledge.docs.map(doc => `${String(doc.title || '')}：${String(doc.summary || '')}`).filter(Boolean)

  try {
    const draft = await generateAiDraft({ prompt, category, context }, ai)
    const created = await payload.create({
      collection: 'articles',
      data: {
        title: draft.title,
        description: draft.description,
        category: category as 'company' | 'technology' | 'industry',
        publishedDate: new Date().toISOString(),
        sections: draft.body.split(/\n{2,}/).filter(Boolean).map(text => ({ text })),
        _status: 'draft',
        reviewStatus: 'draft',
        sourceUrl: '',
      },
      draft: true,
      user: auth.user,
      overrideAccess: false,
    })
    return NextResponse.json({
      id: created.id,
      title: draft.title,
      adminUrl: `/admin/collections/articles/${created.id}`,
      note: '已保存为草稿，请打开核对内容与封面图后直接发布到官网。',
      knowledgeUsed: context.length,
      model: ai.model,
    }, { status: 201 })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'unknown'
    if (message === 'model_shape' || message === 'model_empty') {
      return NextResponse.json({ error: '模型返回内容不完整，未创建草稿。请调整要求后重试。' }, { status: 502 })
    }
    return NextResponse.json({ error: '模型服务暂时不可用，未创建草稿。请稍后重试或人工撰写。' }, { status: 502 })
  }
}
