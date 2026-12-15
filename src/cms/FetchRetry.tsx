'use client'

import { useEffect, type ReactNode } from 'react'
import {
  conflictedDrafts, documentPath, isDocumentMutation, markConflict, recordSavedVersion, versionHeader,
} from '@/lib/draft-version'

export { draftVersions } from '@/lib/draft-version'

type RetryPlan = {
  url: string
  method: string
  headers: Headers
  body: BodyInit
}

/** 冲突响应保持 Payload 认识的错误结构，后台会显示我们本地生成的中文提示。 */
function conflictResponse() {
  return new Response(JSON.stringify({
    errors: [{ message: '这条内容刚被别人改过。你的输入还在本页，确认差异后可以重新保存。' }],
    message: '这条内容刚被别人改过。',
  }), { status: 409, headers: { 'Content-Type': 'application/json' } })
}

/**
 * Payload 的自动保存遇到瞬时网络错误时，会把表单留在“保存中”状态，
 * 手动保存按钮也无法再提交。这里只对带可直接复用 body 的同源 PATCH 做一次延迟重试；
 * Request 对象不克隆、不干预，避免影响 Payload 原有的请求体与凭证。
 *
 * A03：同一份稿件的所有保存都带上“我打开时的版本”。服务器发现版本落后会返回 409，
 * 此时保留页面里的输入、记下冲突、不再替旧窗口自动重发；用户确认后才解除。
 */
export function FetchRetry({ children }: { children: ReactNode }) {
  useEffect(() => {
    const original = window.fetch
    window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
      const method = (init?.method || (input instanceof Request ? input.method : 'GET')).toUpperCase()
      let options: RequestInit = init ?? {}
      let path = ''
      let plan: RetryPlan | null = null

      if (!(input instanceof Request) && (method === 'PATCH' || method === 'POST')) {
        const rawUrl = typeof input === 'string' ? input : input.href
        const url = new URL(rawUrl, window.location.origin)
        if (url.origin === window.location.origin && url.pathname.includes('/api/')) {
          path = documentPath(url)
          if (conflictedDrafts.has(path)) {
            markConflict(path)
            return conflictResponse()
          }
          const version = versionHeader(path, method)
          if (version) {
            const headers = new Headers(options.headers)
            headers.set('x-zhz-draft-version', version)
            options = { ...options, headers }
          }
          if (method === 'PATCH' && options.body && typeof options.body !== 'function') {
            plan = { url: url.href, method, headers: new Headers(options.headers), body: options.body as BodyInit }
          }
        }
      }

      let response: Response
      try {
        response = await original(input, options)
      } catch (error) {
        if (!plan) throw error
        await new Promise((resolve) => setTimeout(resolve, 1200))
        response = await original(plan.url, {
          method: plan.method,
          headers: plan.headers,
          body: plan.body,
          credentials: 'same-origin',
        })
      }

      if (path && isDocumentMutation(method)) {
        if (response.status === 409) markConflict(path)
        else if (response.ok) {
          response.clone().json()
            .then(body => recordSavedVersion(path, body))
            .catch(() => { /* 保存已经成功，版本号留待下次读取时刷新 */ })
        }
      }
      return response
    }
    return () => {
      window.fetch = original
    }
  }, [])

  return <>{children}</>
}
