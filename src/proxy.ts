import { NextResponse, type NextRequest } from 'next/server'

/**
 * Next 16 将 middleware 重命名为 proxy。生产入口若未在反向代理层强制 HTTPS，
 * 这里补一个 308，避免登录 Cookie 或咨询内容走明文 HTTP。
 * 本地 127.0.0.1/localhost 放行；平台代理需正确设置 X-Forwarded-Proto。
 */
export function proxy(request: NextRequest) {
  const host = request.headers.get('host') ?? ''
  const isLocal = host.startsWith('localhost') || host.startsWith('127.0.0.1')
  const proto = request.headers.get('x-forwarded-proto') ?? request.nextUrl.protocol.replace(':', '')

  if (process.env.FORCE_HTTPS === 'true' && !isLocal && proto !== 'https') {
    const url = request.nextUrl.clone()
    url.protocol = 'https:'
    return NextResponse.redirect(url, 308)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
