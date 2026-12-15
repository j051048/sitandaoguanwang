import { withPayload } from '@payloadcms/next/withPayload'
import spaqProducts from './src/data/spaq/products.json' with { type: 'json' }
import spaqSolutions from './src/data/spaq/solutions.json' with { type: 'json' }
import spaqCases from './src/data/spaq/cases.json' with { type: 'json' }
import spaqNews from './src/data/spaq/news.json' with { type: 'json' }

const itemId = value => new URL(value).searchParams.get('itemid')
const sourcePath = value => new URL(value).pathname.replace(/\/{2,}/g, '/')

const legacyTargetRedirects = [
  { source: '/Water/list.aspx', destination: '/products/category/walk', statusCode: 301 },
  { source: '/index.aspx', destination: '/', statusCode: 301 },
  { source: '/sea1/list.aspx', destination: '/products/category/in-situ', statusCode: 301 },
  { source: '/fish/list.aspx', destination: '/products/category/aquaculture', statusCode: 301 },
  { source: '/waterquality/list.aspx', destination: '/products/category/estuary', statusCode: 301 },
  { source: '/FoodSafety/list.aspx', destination: '/products/category/food-safety', statusCode: 301 },
  { source: '/companynews/list.aspx', destination: '/news', statusCode: 301 },
  { source: '/solutions/index.aspx', destination: '/solutions', statusCode: 301 },
  { source: '/caseshowcase/index.aspx', destination: '/cases', statusCode: 301 },
  { source: '/caseshowcase/list.aspx', destination: '/cases', statusCode: 301 },
  { source: '/companyprofile/index.aspx', destination: '/about', statusCode: 301 },
  { source: '/historyofdevelopment/index.aspx', destination: '/about/history', statusCode: 301 },
  { source: '/honoraryqualification/index.aspx', destination: '/about/honors', statusCode: 301 },
  { source: '/servicesamptechnology/index.aspx', destination: '/about/services', statusCode: 301 },
  { source: '/contact/index.aspx', destination: '/contact', statusCode: 301 },
  { source: '/sitemap/index.aspx', destination: '/sitemap', statusCode: 301 },
  { source: '/legaldisclaimer/index.aspx', destination: '/legal', statusCode: 301 },
  { source: '/friendshiplinks/index.aspx', destination: '/links', statusCode: 301 },
  { source: '/search/search.aspx', destination: '/search', statusCode: 301 },
  { source: '/Water/info.aspx', destination: '/products', statusCode: 301 },
  { source: '/sea1/info.aspx', destination: '/products/category/in-situ', statusCode: 301 },
  { source: '/fish/info.aspx', destination: '/products/category/aquaculture', statusCode: 301 },
  { source: '/waterquality/info.aspx', destination: '/products/category/estuary', statusCode: 301 },
  { source: '/FoodSafety/info.aspx', destination: '/products/category/food-safety', statusCode: 301 },
  { source: '/solutions/info.aspx', destination: '/solutions', statusCode: 301 },
  { source: '/caseshowcase/info.aspx', destination: '/cases', statusCode: 301 },
  { source: '/companynews/info.aspx', destination: '/news', statusCode: 301 },
]

const caseGroupByLcid = {
  45: 'ocean',
  63: 'aquaculture',
  44: 'water',
  64: 'catering',
  5: 'food-safety',
}

const legacyCaseGroupRedirects = Object.entries(caseGroupByLcid).flatMap(([lcid, group]) =>
  ['/caseshowcase/index.aspx', '/caseshowcase/list.aspx'].map(source => ({
    source,
    destination: `/cases?group=${group}`,
    statusCode: 301,
    has: [{ type: 'query', key: 'lcid', value: lcid }],
  })),
)

const legacyDetailRedirects = [
  ...spaqProducts.map(product => ({
    source: sourcePath(product.sourceUrl),
    destination: `/products/${product.id}`,
    statusCode: 301,
    has: [{ type: 'query', key: 'itemid', value: itemId(product.sourceUrl) }],
  })),
  ...spaqSolutions.map(solution => ({
    source: sourcePath(solution.sourceUrl),
    destination: `/solutions/${solution.id}`,
    statusCode: 301,
    has: [{ type: 'query', key: 'itemid', value: itemId(solution.sourceUrl) }],
  })),
  ...spaqCases.map(item => ({
    source: sourcePath(item.sourceUrl),
    destination: `/cases/${item.id}`,
    statusCode: 301,
    has: [{ type: 'query', key: 'itemid', value: itemId(item.sourceUrl) }],
  })),
  ...spaqNews.map(item => ({
    source: sourcePath(item.sourceUrl),
    destination: `/news/${item.id}`,
    statusCode: 301,
    has: [{ type: 'query', key: 'itemid', value: itemId(item.sourceUrl) }],
  })),
]

const retiredSiteRedirects = [
  { source: '/en', destination: '/', statusCode: 301 },
  { source: '/en/:path*', destination: '/', statusCode: 301 },
  { source: '/h-col-103.html', destination: '/products', statusCode: 301 },
  { source: '/h-col-104.html', destination: '/solutions', statusCode: 301 },
  { source: '/h-col-101.html', destination: '/about', statusCode: 301 },
  { source: '/h-col-153.html', destination: '/about/services', statusCode: 301 },
  { source: '/research', destination: '/about/services', statusCode: 301 },
  { source: '/insights', destination: '/news', statusCode: 301 },
  { source: '/insights/:path*', destination: '/news', statusCode: 301 },
  { source: '/support', destination: '/about/services', statusCode: 301 },
  { source: '/support/:path*', destination: '/about/services', statusCode: 301 },
  { source: '/solutions/school-food-safety', destination: '/solutions', statusCode: 301 },
  { source: '/solutions/school-food-safety/:path*', destination: '/solutions', statusCode: 301 },
  { source: '/terms', destination: '/legal', statusCode: 301 },
  { source: '/about/qualifications', destination: '/about/honors', statusCode: 301 },
  { source: '/compare', destination: '/products', statusCode: 301 },
  { source: '/compare/:path*', destination: '/products', statusCode: 301 },
  { source: '/cases/procuratorate-police-lab-construction', destination: '/cases', statusCode: 301 },
  { source: '/cases/huli-public-security-lab', destination: '/cases', statusCode: 301 },
]

/** @type {import('next').NextConfig} */
const config = {
  distDir: process.env.ZHZ_VERIFY_BUILD === '1' ? '.local/verify-next' : '.next',
  poweredByHeader: false,
  // Playwright 与本地手工验收都通过 127.0.0.1 访问，而站点 URL 常用 localhost；
  // Next 16.5 默认拦截跨源 dev 资源，会导致客户端脚本不水合，需显式放行本机两个来源。
  allowedDevOrigins: ['127.0.0.1', 'localhost'],
  turbopack: { root: process.cwd() },
  outputFileTracingRoot: process.cwd(),
  // Next 16 的静态外壳 + 'use cache' 模型：页面按静态壳预渲染，数据由 lib/catalog 的缓存函数提供，
  // CMS 保存时通过 revalidateTag('catalog') 失效，避免此前 force-dynamic 造成的全站按请求渲染。
  cacheComponents: true,
  experimental: {
    globalNotFound: true,
    ...(process.env.ZHZ_VERIFY_BUILD === '1' ? { cpus: 2, staticGenerationMaxConcurrency: 1 } : {}),
  },
  images: {
    qualities: [75, 90],
    formats: ['image/avif', 'image/webp'],
    // B05：上传图带 ?v= 版本号，优化结果可以长期缓存；默认 60 秒会让重复访问重新回源。
    minimumCacheTTL: 31536000,
    // Payload 上传图会带 ?v= 缓存版本号；Next 16 只放行 localPatterns 里匹配的本地图。
    // 必须写 '/**'：picomatch 的 '**' 不匹配以 / 开头的绝对路径，写成 '**' 会让
    // 所有本地图（含 /images/*.webp）的 /_next/image 请求全部 400。省略 search 即不限制查询串。
    localPatterns: [{ pathname: '/**' }],
    remotePatterns: [{ protocol: 'https', hostname: '*.public.blob.vercel-storage.com' }],
    // 自建容器里 next 绑在 0.0.0.0、Traefik 又传 x-forwarded-proto=https，
    // Next 16 优化本地图时会拼成 https://0.0.0.0:3000/... 回源自己，明文端口收到 TLS
    // 握手直接 EPROTO，表现为全站图片 500/破图。容器镜像里用 SELF_HOSTED_IMAGES=1
    // 仅使用预先生成的公开资源，避免服务端回源。回退开关保留原有直出模式。
    ...(process.env.SELF_HOSTED_IMAGES === '1' ? process.env.DISABLE_IMAGE_VARIANTS === '1'
      ? { unoptimized: true }
      : { loader: 'custom', loaderFile: './src/lib/self-hosted-loader.ts',
          imageSizes: [32,48,64,96,128,192,256,320,384], deviceSizes: [480,640,750,828,1080,1200,1920,2048,3840] }
      : {}),
    dangerouslyAllowLocalIP: true,
  },
  async redirects() {
    return [
      ...legacyCaseGroupRedirects,
      ...legacyDetailRedirects,
      ...legacyTargetRedirects,
      ...retiredSiteRedirects,
    ]
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains; preload' },
          ...(process.env.SITE_INDEXABLE === 'true' ? [] : [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }]),
        ],
      },
      {
        source: '/spaq/media/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
      {
        source: '/spaq/brand/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
      {
        source: '/spaq/materials/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
    ]
  },
}

export default withPayload(config)
