'use client'
import { Button } from '@/components/ui/button'
export default function ErrorPage({ reset }: { reset: () => void }) { return <section className="error-section"><div className="container"><p className="eyebrow">TEMPORARILY UNAVAILABLE</p><h1>页面暂时无法加载。</h1><p>请稍后重试。业务咨询可拨打 400-855-8955。</p><Button onClick={reset}>重新加载</Button></div></section> }
