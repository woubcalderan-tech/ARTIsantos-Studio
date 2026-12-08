import { expect, test } from 'vitest'
import { approvedDraft } from '../../src/features/homepage/registry'
import { validHomepageDraft } from '../../src/features/homepage/validate-draft'
import { draftReducer, initialDraftHistory } from '../../src/features/website-studio/draft-history'

test('homepage draft validates safe references and protected structure', () => {
  expect(validHomepageDraft(approvedDraft)).toBe(true)
  const invalid = [
    (draft: typeof approvedDraft) => { draft.content.hero.primary.to = 'javascript:alert(1)' },
    (draft: typeof approvedDraft) => { draft.content.hero.portrait.src = 'https://elsewhere.example/image.png' },
    (draft: typeof approvedDraft) => { draft.content.featured.slides[0]!.collectionId = 'unknown' },
    (draft: typeof approvedDraft) => { draft.content.collections.cards[0]!.id = 'unknown' },
    (draft: typeof approvedDraft) => { draft.content.craftsmanship.workshops[0]!.images = [] },
    (draft: typeof approvedDraft) => { draft.content.hero.description = '' },
    (draft: typeof approvedDraft) => { draft.content.globals.footer.groups[2]!.links[0]!.to = '/shop' },
    (draft: typeof approvedDraft) => { draft.sections = draft.sections.map((entry) => entry.id === 'footer' ? { ...entry, visible: false } : entry) },
    (draft: typeof approvedDraft) => { draft.sections = [...draft.sections].reverse() },
  ]
  for (const edit of invalid) {
    const draft = structuredClone(approvedDraft)
    edit(draft)
    expect(validHomepageDraft(draft)).toBe(false)
  }
})

test('draft history groups text, records structural changes and isolates published defaults', () => {
  let state = initialDraftHistory
  for (const text of ['A', 'Art', 'Art made slowly']) {
    state = draftReducer(state, { type: 'edit', group: 'headline', edit: ({ content }) => { content.hero.headline = text } })
  }
  expect(state.past).toHaveLength(1)
  state = draftReducer(state, { type: 'seal' })
  state = draftReducer(state, { type: 'edit', edit: ({ content }) => { content.globals.announcementVisible = false } })
  const undone = draftReducer(state, { type: 'undo' })
  expect(undone.present.content.hero.headline).toBe('Art made slowly')
  expect(undone.present.content.globals.announcementVisible).toBe(true)
  expect(draftReducer(undone, { type: 'redo' }).present.content.globals.announcementVisible).toBe(false)
  expect(draftReducer(undone, { type: 'undo' }).present).toEqual(approvedDraft)
  expect(approvedDraft.content.hero.headline).toBe('The extraordinary awaits.')
})
