import type { Selection } from './input'

// Contracts only. Proposed fields must be confirmed and validated before evaluation.
export interface InputInterpreter {
  propose(text: string): Promise<{ fields: Partial<Selection>; confirmed: false }>
}
type Facts = { readonly ruleIds: readonly string[]; readonly reasons: readonly string[] }
export interface ExplanationWriter {
  explain(facts: Facts): Promise<{ draftText: string; status: 'review' }>
}
declare const serverGrant: unique symbol
type Scope = { readonly [serverGrant]: true }
type Reference = { id: string; version: string }
export interface EvidenceLookup {
  find(query: { ruleId: string }, scope: Scope): Promise<readonly Reference[]>
}
export interface SalesDraftWriter {
  draft(
    facts: Facts & { reviewed: true },
    refs: readonly Reference[],
  ): Promise<{
    text: string
    references: readonly Reference[]
    status: 'review-only'
  }>
}
