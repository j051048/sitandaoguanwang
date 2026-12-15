'use client'

import Script from 'next/script'

/**
 * 隐私友好的访问统计：Plausible 无 Cookie，不需要同意弹窗。
 * 未配置域名时不渲染任何脚本，本地/预览环境不受影响。
 */
export function Analytics() {
  const domain = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN?.trim()
  if (!domain) return null
  return (
    <Script
      defer
      onReady={() => { window.dispatchEvent(new Event('zhz:analytics-ready')) }}
      data-domain={domain}
      src="https://plausible.io/js/script.js"
      strategy="afterInteractive"
    />
  )
}
