'use client'

import { useEffect, useRef } from 'react'

type Props = Record<string, string | number | boolean>

declare global {
  interface Window {
    plausible?: (event: string, options?: { props?: Props }) => void
  }
}

/**
 * Sends a privacy-friendly custom event to the already-loaded Plausible script.
 * No-op in local/preview environments without analytics. Never pass personal data.
 */
export function trackEvent(event: string, props?: Props) {
  if (typeof window === 'undefined') return
  try {
    if (window.plausible) {
      window.plausible(event, props ? { props } : undefined)
    } else if (process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN?.trim()) {
      const path = window.location.pathname
      window.addEventListener('zhz:analytics-ready', () => {
        if (window.location.pathname === path) window.plausible?.(event, props ? { props } : undefined)
      }, { once: true })
    }
  } catch {
    // Analytics must never block the page or a form submission.
  }
}

export function PageEvent({ event }: { event: string }) {
  const sent = useRef(false)
  useEffect(() => {
    if (sent.current) return
    sent.current = true
    trackEvent(event)
  }, [event])
  return null
}

export function TrackedAnchor({ href, event, className, children }: { href: string; event: string; className?: string; children: React.ReactNode }) {
  return (
    <a href={href} className={className} onClick={() => trackEvent(event)}>
      {children}
    </a>
  )
}
