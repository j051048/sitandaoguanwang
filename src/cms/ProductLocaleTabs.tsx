'use client'

import { useEffect } from 'react'
import { useFormFields } from '@payloadcms/ui'
import { ArrowUpRight, Languages } from 'lucide-react'

export function ProductLocaleTabs() {
  const slug = useFormFields(([fields]) => (fields?.slug?.value as string) || '')

  useEffect(() => {
    document.body.classList.add('zhz-product-edit')
    return () => document.body.classList.remove('zhz-product-edit')
  }, [])

  return (
    <div className="zhz-locale-tabs">
      <div className="zhz-locale-tabs__bar" role="tablist" aria-label="产品语言">
        <span role="tab" aria-selected="true" className="zhz-locale-tab is-active">
          中文内容 <span>主语言</span>
        </span>
        <a
          role="tab"
          aria-selected="false"
          className="zhz-locale-tab"
          href={slug ? `/en/products/${slug}` : '/en/products'}
          target="_blank"
          rel="noopener noreferrer"
        >
          English 预览 <ArrowUpRight size={13} />
        </a>
      </div>
      <p className="zhz-locale-tabs__note">
        <Languages size={14} aria-hidden="true" />
        在下方「中英对照与英文编辑」中修改英文。这里打开的是已经发布的英文页面。
      </p>
    </div>
  )
}
