import type { AdminViewServerProps } from 'payload'
import { AdminShellView } from './AdminShellView'
import { InquiryInboxView } from './InquiryInboxView'

export function InquiryInboxPage(props: AdminViewServerProps) {
  return <AdminShellView props={props}><InquiryInboxView /></AdminShellView>
}
