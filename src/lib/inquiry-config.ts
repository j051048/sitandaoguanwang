import { isIP } from 'node:net'

type InquiryEnvironment = { [Key in 'NODE_ENV' | 'DATABASE_URL' | 'PAYLOAD_SECRET' | 'VERCEL' | 'INQUIRY_TRUSTED_PROXY_HEADER']?: string }

export function inquiryConfigured(env: InquiryEnvironment = process.env) {
  return Boolean(env.DATABASE_URL && env.PAYLOAD_SECRET && (
    env.NODE_ENV !== 'production' || env.VERCEL === '1' || validProxyHeader(env.INQUIRY_TRUSTED_PROXY_HEADER)
  ))
}

function validProxyHeader(value?: string) {
  return Boolean(value && /^[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(value))
}

/** The configured proxy MUST replace this header and be the only ingress to Node. */
export function trustedClientIP(headers: Headers, env: InquiryEnvironment = process.env): string {
  const header = env.VERCEL === '1' ? 'x-vercel-forwarded-for' : env.INQUIRY_TRUSTED_PROXY_HEADER
  if (!header) {
    if (env.NODE_ENV !== 'production') return '127.0.0.1'
    throw new Error('A trusted ingress IP header is required for inquiries')
  }
  if (!validProxyHeader(header)) throw new Error('Invalid trusted ingress header configuration')
  // Accept exactly one address. A forwarded chain is not an authenticated client identity.
  const value = headers.get(header)?.trim() || ''
  const version = isIP(value)
  if (!version) throw new Error('Trusted ingress did not provide a valid client IP')
  if (version === 4) return value
  const canonical = new URL(`http://[${value}]/`).hostname.slice(1, -1)
  if (canonical.startsWith('::ffff:')) {
    const groups = canonical.slice(7).split(':')
    if (groups.length === 2) return groups.flatMap(group => { const n = parseInt(group, 16); return [n >> 8, n & 255] }).join('.')
  }
  return canonical
}
