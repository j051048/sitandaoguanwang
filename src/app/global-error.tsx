'use client'

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <html lang="zh-CN">
      <body
        style={{
          margin: 0,
          minHeight: '100vh',
          padding: '24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#f5f8fc',
          color: '#22364d',
          fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif',
        }}
      >
        <div
          style={{
            maxWidth: '540px',
            padding: '40px 32px',
            border: '1px solid #dfe7f0',
            background: '#fff',
            textAlign: 'center',
            boxShadow: '0 4px 20px rgba(15, 55, 110, 0.06)',
          }}
        >
          <p style={{ margin: '0 0 12px', color: '#214d97', fontSize: '13px', fontWeight: 700, letterSpacing: '1px' }}>
            STANDARDS
          </p>
          <h1 style={{ margin: '0 0 16px', fontSize: '26px', fontWeight: 600 }}>页面暂时无法访问</h1>
          <p style={{ margin: '0 0 28px', color: '#62707e', fontSize: '15px', lineHeight: 1.8 }}>
            系统服务正在处理中，请稍后刷新重试。
            <br />
            业务咨询请联系：<strong>400-855-8955</strong>
          </p>
          <button
            type="button"
            onClick={() => reset()}
            style={{
              padding: '12px 28px',
              border: 'none',
              background: '#214d97',
              color: '#fff',
              fontSize: '14px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            重新加载
          </button>
        </div>
      </body>
    </html>
  )
}
