'use client'

import { DefaultListView, useListQuery } from '@payloadcms/ui'
import type { ListViewClientProps } from 'payload'
import { useEffect, useRef, useState } from 'react'

type AdminListLoadError = {
  code: string
  message: string
  at: string
}

function formatTime(value: string): string {
  try {
    return new Intl.DateTimeFormat('zh-CN', {
      dateStyle: 'medium',
      timeStyle: 'medium',
      timeZone: 'Asia/Shanghai',
    }).format(new Date(value))
  } catch {
    return value
  }
}

export function SafeListView(props: ListViewClientProps) {
  const { data } = useListQuery()
  const loadError = (data as { __listLoadError?: AdminListLoadError } | undefined)?.__listLoadError
  const headingRef = useRef<HTMLHeadingElement>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (loadError) headingRef.current?.focus()
  }, [loadError])

  if (!loadError) return <DefaultListView {...props} />

  const details = `错误编号：${loadError.code}\n时间：${formatTime(loadError.at)}\n原因：${loadError.message}`

  const copyDetails = async () => {
    try {
      await navigator.clipboard.writeText(details)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="zhz-list-failure">
      <div className="zhz-list-failure__card">
        <p className="zhz-list-failure__kicker">列表暂时没有加载出来</p>
        <h1 className="zhz-list-failure__title" ref={headingRef} tabIndex={-1}>
          内容没有丢失，可以稍后重试
        </h1>
        <p className="zhz-list-failure__text" role="alert">
          系统这次没能读到列表数据。常见原因是数据库正在升级、连接短暂中断，或某个字段还没有就绪。已保存的内容不会被这条提示影响。
        </p>
        <p className="zhz-list-failure__code">
          错误编号 <strong>{loadError.code}</strong>
          <span aria-hidden="true"> · </span>
          {formatTime(loadError.at)}
        </p>
        <div className="zhz-list-failure__actions">
          <button type="button" className="zhz-list-failure__button zhz-list-failure__button--primary" onClick={() => window.location.reload()}>
            重新加载
          </button>
          <a className="zhz-list-failure__button" href="/admin">
            返回工作台
          </a>
          <a className="zhz-list-failure__button" href="/" target="_blank" rel="noreferrer">
            打开官网
          </a>
          <button type="button" className="zhz-list-failure__button" onClick={() => void copyDetails()}>
            {copied ? '已复制' : '复制错误编号'}
          </button>
          <span className="zhz-sr-only" aria-live="polite">{copied ? '错误信息已复制到剪贴板' : ''}</span>
        </div>
        <details className="zhz-list-failure__details">
          <summary>技术信息（反馈问题时提供）</summary>
          <pre>{details}</pre>
        </details>
        <p className="zhz-list-failure__hint">
          如果反复出现，请把错误编号发给网站维护同事，并说明刚才在哪个栏目操作。
        </p>
      </div>
    </div>
  )
}
