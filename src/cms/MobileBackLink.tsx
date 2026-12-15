'use client'

import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export function MobileBackLink() {
  return (
    <Link href="/admin" className="zhz-mobile-back">
      <ArrowLeft size={16} aria-hidden="true" />
      返回工作台
    </Link>
  )
}
