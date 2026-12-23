import type { ActionResponse } from '~/types/action'
import type { BookDetailResponse } from '~/types/book'

export const BOOK_PARSING_ACTION = 'book_parsing'

const IN_PROGRESS_STATUSES: ReadonlySet<string> = new Set(['new', 'pending', 'processing'])

/**
 * Newest action of the given type. The backend returns actions newest first,
 * but a book can have several parsing jobs after re-parsing, so pick the
 * highest id explicitly instead of relying on the order.
 */
export const getLatestAction = (
  actions: ActionResponse[] | null | undefined,
  type: string
): ActionResponse | undefined => {
  let latest: ActionResponse | undefined
  for (const action of actions ?? []) {
    if (action.type === type && (!latest || action.id > latest.id)) {
      latest = action
    }
  }
  return latest
}

/** True while the newest parsing job of the book has not finished */
export const isBookParsing = (book: BookDetailResponse): boolean => {
  const action = getLatestAction(book.actions, BOOK_PARSING_ACTION)
  return action !== undefined && IN_PROGRESS_STATUSES.has(action.status)
}
