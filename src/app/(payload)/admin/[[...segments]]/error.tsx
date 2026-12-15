'use client'

import { useEffect, useRef } from 'react'

export default function AdminError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const headingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    console.error(error)
    headingRef.current?.focus()
  }, [error])

  const code = error.digest || 'UNKNOWN'

  return (
    <div className="zhz-list-failure">
      <div className="zhz-list-failure__card">
        <p className="zhz-list-failure__kicker">管理后台暂时没有打开</p>
        <h1 className="zhz-list-failure__title" ref={headingRef} tabIndex={-1}>
          页面加载遇到问题，可以重试
        </h1>
        <p className="zhz-list-failure__text" role="alert">
          这次没有把后台页面完整加载出来。已经保存的内容不会因此丢失；可以点「重试」，或先回工作台。
        </p>
        <p className="zhz-list-failure__code">
          错误编号 <strong>{code}</strong>
        </p>
        <div className="zhz-list-failure__actions">
          <button type="button" className="zhz-list-failure__button zhz-list-failure__button--primary" onClick={() => reset()}>
            重试
          </button>
          <a className="zhz-list-failure__button" href="/admin">
            返回工作台
          </a>
          <a className="zhz-list-failure__button" href="/" target="_blank" rel="noreferrer">
            打开官网
          </a>
        </div>
        <details className="zhz-list-failure__details">
          <summary>技术信息（反馈问题时提供）</summary>
          <pre>{`错误编号：${code}\n${error.message || '未提供错误信息'}`}</pre>
        </details>
        <p className="zhz-list-failure__hint">
          如果点「重试」后仍然打不开，请把错误编号发给网站维护同事。
        </p>
      </div>
    </div>
  )
}
