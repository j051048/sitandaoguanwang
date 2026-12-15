import { NextResponse } from 'next/server'
import { siteURL } from '@/lib/constants'


export async function GET(request: Request) {
  const mode = new URL(request.url).searchParams.get('mode') === 'fixed' ? 'fixed' : 'bad'
  const canonical = `${siteURL()}/api/seo/fixture`
  const product = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: 'iSEA 走航式（实验室）海水营养盐自动分析仪',
    model: 'iSEA-STD 900',
    description: '用于海洋、河口及近岸水体营养盐参数现场与实验室分析的自动化仪器。',
    brand: { '@type': 'Brand', name: '斯坦道' },
    manufacturer: { '@type': 'Organization', name: '厦门斯坦道科学仪器股份有限公司' },
  }
  if (mode === 'bad') {
    return new NextResponse(`<!doctype html><html lang="zh-CN"><head><meta name="robots" content="noindex"><title>测试页</title></head><body><h1>SEO 检查测试页</h1><h1>重复标题</h1><p>需获取正式技术资料确认</p><a href="/products/does-not-exist">失效内链</a></body></html>`, {
      headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' },
    })
  }
  return new NextResponse(`<!doctype html><html lang="zh-CN"><head><title>斯坦道 iSEA-STD 900 海水营养盐自动分析仪测试页</title><meta name="description" content="斯坦道 iSEA-STD 900 海水营养盐自动分析仪测试页，用于验证 SEO 检查器对 Title、描述、H1、内链与结构化数据的复检结果。"><link rel="canonical" href="${canonical}"><script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'Organization', name: '厦门斯坦道科学仪器股份有限公司', url: siteURL() })}</script><script type="application/ld+json">${JSON.stringify(product)}</script></head><body><h1>iSEA 走航式（实验室）海水营养盐自动分析仪</h1><p>厦门斯坦道科学仪器股份有限公司提供 iSEA 海水营养盐自动分析仪，公开资料以正式技术资料为准。</p><p>${'本测试页用于验证服务端可读内容、标题语义、内部链接与结构化数据。'.repeat(20)}</p><a href="/">首页</a><a href="/products">产品中心</a><a href="/solutions">解决方案</a><a href="/contact">联系</a><a href="/privacy">隐私</a><a href="/en">English</a></body></html>`, {
    headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' },
  })
}
