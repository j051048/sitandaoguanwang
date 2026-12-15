import type { AdminViewServerProps } from 'payload'
import { AdminShellView } from './AdminShellView'
import { SeoAuditCenter } from './SeoAuditCenter'

export function SeoAuditPage(props: AdminViewServerProps) {
  return <AdminShellView props={props}><SeoAuditCenter /></AdminShellView>
}
