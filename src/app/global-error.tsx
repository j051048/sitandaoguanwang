'use client'

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <html lang="zh-CN">
      <body style={{ margin: 0, fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif', background: '#f4f7f7', color: '#172c36', display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', padding: '24px' }}>
        <div style={{ maxWidth: '540px', background: '#fff', padding: '40px 32px', borderRadius: '6px', boxShadow: '0 4px 20px rgba(0,0,0,0.06)', border: '1px solid #dfe6e7', textAlign: 'center' }}>
          <p style={{ color: '#0075ad', fontSize: '13px', fontWeight: 700, letterSpacing: '1px', margin: '0 0 12px' }}>STANDARDS</p>
          <h1 style={{ fontSize: '26px', margin: '0 0 16px', fontWeight: 600 }}>页面暂时无法访问</h1>
          <p style={{ color: '#62737b', fontSize: '15px', lineHeight: 1.8, margin: '0 0 28px' }}>
            系统服务正在处理中，请稍后刷新重试。<br />
            业务咨询请联系：<strong>400-855-8955</strong> 或 <strong>18655409318</strong>
          </p>
          <button
            onClick={() => reset()}
            style={{ background: '#0075ad', color: '#fff', border: 'none', padding: '12px 28px', fontSize: '14px', fontWeight: 600, borderRadius: '4px', cursor: 'pointer' }}
          >
            重新加载
          </button>
        </div>
      </body>
    </html>
  )
}
