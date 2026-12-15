import type { AdminViewServerProps } from 'payload'
import { AdminShellView } from './AdminShellView'
import { AiDraftAssistant } from './AiDraftAssistant'

export function AiDraftPage(props: AdminViewServerProps) {
  return <AdminShellView props={props}><AiDraftAssistant /></AdminShellView>
}
