'use client'

import { useReportWebVitals } from 'next/web-vitals'
import { routeTemplate } from '@/lib/rum'

function device(): 'desktop' | 'mobile' | 'tablet' | 'unknown' {
  if (typeof navigator === 'undefined') return 'unknown'
  const touch = navigator.maxTouchPoints > 0
  const width = window.innerWidth
  if (touch && width < 768) return 'mobile'
  if (touch) return 'tablet'
  return width >= 1024 ? 'desktop' : 'unknown'
}

function report({ name, value }: { name: string; value: number }) {
  if (navigator.doNotTrack === '1' || !['CLS', 'INP', 'LCP'].includes(name)) return
  if (!Number.isFinite(value) || value < 0) return
  const body = JSON.stringify({ metric: name, value, route: routeTemplate(location.pathname), device: device() })
  try {
    if (navigator.sendBeacon?.('/api/rum', new Blob([body], { type: 'application/json' }))) return
  } catch { /* Browser refused a beacon, try keepalive. */ }
  void fetch('/api/rum', { method: 'POST', body, keepalive: true, headers: { 'Content-Type': 'application/json' } }).catch(() => {})
}

function Metrics() {
  useReportWebVitals(report)
  return null
}

export function Rum() {
  return process.env.NEXT_PUBLIC_RUM === '1' ? <Metrics /> : null
}
