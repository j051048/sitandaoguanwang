'use client'

import { useState } from 'react'
import Link from 'next/link'
import { BackToWorkbench } from './BackToWorkbench'

type Result = { id: number | string; title: string; adminUrl: string; knowledgeUsed: number }

export function AiDraftAssistant() {
  const [prompt, setPrompt] = useState('')
  const [category, setCategory] = useState('company')
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<Result | null>(null)
  const [error, setError] = useState('')
  const [missing, setMissing] = useState<string[]>([])

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    if (busy) return
    setBusy(true); setError(''); setMissing([]); setResult(null)
    try {
      const response = await fetch('/api/ai/draft', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, category }),
      })
      const data = await response.json().catch(() => ({})) as Result & { error?: string; missing?: string[] }
      if (!response.ok) {
        setError(data.error || '生成失败，请稍后重试。')
        setMissing(Array.isArray(data.missing) ? data.missing : [])
        return
      }
      setResult(data)
    } catch {
      setError('网络请求没有成功，请稍后重试。')
    } finally { setBusy(false) }
  }

  return (
    <section className="zhz-ai">
      <BackToWorkbench />
      <header className="zhz-workbench__head">
        <div>
          <p className="zhz-eyebrow">更多工具 · 智能写稿</p>
          <h1>智能写稿助手</h1>
          <p className="zhz-workbench__sub">输入你想写的主题，帮您快速起草一篇新闻初稿。写好的内容会先放进草稿箱，您检查修改满意后再点「发布到官网」。</p>
        </div>
      </header>
      <form className="zhz-ai__form" onSubmit={submit}>
        <label htmlFor="ai-category">要发到哪个文章分类？</label>
        <select id="ai-category" value={category} onChange={e => setCategory(e.target.value)}>
          <option value="company">公司动态</option>
          <option value="technology">技术洞察</option>
          <option value="industry">行业观察</option>
        </select>
        <label htmlFor="ai-prompt">告诉助手您想写什么（10–1000 字）</label>
        <textarea
          id="ai-prompt"
          required
          minLength={10}
          maxLength={1000}
          rows={6}
          value={prompt}
          onChange={e => setPrompt(e.target.value)}
          placeholder="例如：写一篇面向市场监管客户的短文，介绍便携式快检设备怎样帮执法人员节省现场送检时间，语气专业平实，不要编造具体参数或客户名称。"
        />
        <button className="zhz-button" type="submit" disabled={busy}>{busy ? '正在帮您起草…' : '帮我生成新闻草稿'}</button>
      </form>
      {error && (
        <div className="zhz-notice zhz-notice--warn" role="alert">
          <strong>{missing.length > 0 ? '智能写稿助手目前暂未开通' : error}</strong>
          {missing.length > 0 && (
            <>
              <p>如需使用该功能，请联系技术负责人帮忙接入大模型；平时直接在左侧「新闻动态」手写发布即可，完全不受影响。</p>
              <details className="zhz-tech-details">
                <summary>供技术人员查看：当前缺少的配置项</summary>
                <ul>{missing.map(item => <li key={item}>{item}</li>)}</ul>
              </details>
            </>
          )}
        </div>
      )}
      {result && (
        <div className="zhz-notice" role="status">
          <strong>新闻草稿已生成：{result.title}</strong>
          <p>本次参考了 {result.knowledgeUsed} 条公司资料库口径。请点下面按钮打开草稿，核对文字并配好封面图，满意后直接发布到官网。</p>
          <Link className="zhz-button" href={result.adminUrl}>打开这篇草稿</Link>
        </div>
      )}
      {!result && !error && <p className="zhz-empty-line">提示：生成的内容只会先存成草稿，绝不会自动发布到官网；不开启此功能时，手动写新闻完全不受影响。</p>}
    </section>
  )
}
