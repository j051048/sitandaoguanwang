import type { MetadataRoute } from 'next'
import { siteURL } from '@/lib/constants'

const excluded = ['/admin', '/api/', '/api$', '/preview/', '/preview$', '/search', '/compare', '/en/search', '/en/compare']

// Specific Allow paths can coexist with a CDN's less specific Disallow: /.
// Never give a named crawler a blanket exemption for the whole hostname.
const publicPaths = [
  '/$', '/en$', '/sitemap.xml$', '/images/', '/_next/static/', '/_next/image',
  ...['', '/en'].flatMap(prefix =>
    ['products', 'solutions', 'research', 'cases', 'insights', 'news', 'support', 'contact', 'about', 'materials', 'links', 'privacy', 'legal', 'terms', 'sitemap']
      .flatMap(section => [`${prefix}/${section}$`, `${prefix}/${section}/`])),
  '/spaq/',
]

export default function robots(): MetadataRoute.Robots {
  const site = siteURL()
  const sitemap = `${site}/sitemap.xml`
  if (process.env.SITE_INDEXABLE !== 'true') return { rules: { userAgent: '*', disallow: '/' }, sitemap }
  const rules: MetadataRoute.Robots['rules'] = [{ userAgent: '*', allow: '/', disallow: excluded }]
  if (site === 'https://zhz.flydao.top' || site === 'https://www.spaq.com.cn') {
    rules[0].other = { 'Content-Signal': 'search=yes,ai-input=yes,ai-train=no,use=reference' }
    rules.push({
      userAgent: ['Baiduspider', 'Bytespider', 'KimiBot'],
      allow: publicPaths,
      disallow: ['/', ...excluded],
    })
    rules.push({ userAgent: ['GPTBot', 'ClaudeBot', 'CCBot', 'Google-Extended'], disallow: '/' })
  }
  return { rules, sitemap }
}
