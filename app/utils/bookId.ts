import type { BookId } from '~/types/book'

/** Public book ids are UUIDs; old numeric ids (/book/model/199) no longer exist */
const BOOK_ID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export const isBookId = (value: unknown): value is BookId =>
  typeof value === 'string' && BOOK_ID_PATTERN.test(value)

/** `data.reason` of the 404 error, so the error page says "book not found" */
export const BOOK_NOT_FOUND_REASON = 'book_not_found'

export const BOOK_NOT_FOUND_MESSAGE = 'Book not found'

/** Fatal 404 for a book page: the backend 404s an unknown, foreign or malformed id alike */
export const createBookNotFoundError = (): ReturnType<typeof createError> =>
  createError({
    statusCode: 404,
    statusMessage: BOOK_NOT_FOUND_MESSAGE,
    data: { reason: BOOK_NOT_FOUND_REASON },
    fatal: true
  })
