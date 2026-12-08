import { approvedDraft, type HomepageDraft } from '../homepage/registry'
import { validHomepageDraft } from '../homepage/validate-draft'

type History = {
  past: HomepageDraft[]
  present: HomepageDraft
  future: HomepageDraft[]
  group?: string
}

export type DraftEdit = (next: HomepageDraft) => void
export type ChangeDraft = (edit: DraftEdit, group?: string) => void
type Action = { type: 'edit'; edit: DraftEdit; group?: string } | { type: 'undo' | 'redo' | 'reset' | 'seal' }

export const initialDraftHistory: History = { past: [], present: approvedDraft, future: [] }

export function sameDraft(left: HomepageDraft, right: HomepageDraft) {
  return JSON.stringify(left) === JSON.stringify(right)
}

export function draftReducer(history: History, action: Action): History {
  const { past, present, future } = history
  switch (action.type) {
    case 'undo': {
      const previous = past.at(-1)
      return previous ? { past: past.slice(0, -1), present: previous, future: [present, ...future] } : history
    }
    case 'redo': {
      const next = future[0]
      return next ? { past: [...past, present], present: next, future: future.slice(1) } : history
    }
    case 'seal':
      return history.group ? { ...history, group: undefined } : history
    case 'reset':
      return sameDraft(approvedDraft, present) ? history : { past: [...past.slice(-99), present], present: approvedDraft, future: [] }
    case 'edit': {
      const candidate = structuredClone(present)
      action.edit(candidate)
      if (!validHomepageDraft(candidate) || sameDraft(candidate, present)) return history
      const grouped = action.group !== undefined && action.group === history.group && !future.length
      return { past: grouped ? past : [...past.slice(-99), present], present: candidate, future: [], group: action.group }
    }
  }
}
