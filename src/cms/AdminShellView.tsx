import { DefaultTemplate } from '@payloadcms/next/templates'
import type { AdminViewServerProps } from 'payload'
import type { ReactNode } from 'react'

export function AdminShellView({ props, children }: { props: AdminViewServerProps; children: ReactNode }) {
  const { initPageResult } = props
  return (
    <DefaultTemplate
      collectionSlug={props.collectionSlug}
      docID={props.docID}
      globalSlug={props.globalSlug}
      i18n={props.i18n}
      locale={props.locale}
      params={props.params}
      payload={props.payload}
      permissions={props.permissions}
      req={initPageResult.req}
      searchParams={props.searchParams}
      user={props.user}
      viewActions={props.viewActions}
      viewType={props.viewType}
      visibleEntities={initPageResult.visibleEntities}
    >
      {children}
    </DefaultTemplate>
  )
}
