import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { BookDetailResponse, BookId } from '@/types/book'
import type { ActionStatus } from '@/types/action'
import type { RequestParams } from '~/types/api'
import { useBookService } from '~/services/bookService' 
import { getApiErrorStatus } from '~/utils/apiError'
import { getLatestAction } from '~/utils/bookActions'

export const useBookStore = defineStore('bookStore', () => {
  const books = ref<BookDetailResponse[]>([])
  const meta = ref({
    total: 0,
    limit: 10,
    offset: 0
  })
  const isLoading = ref<boolean>(false)
  const error = ref<string | null>(null)
  /** Only the newest request may write its answer: an older, slower one is dropped */
  let latestRequest = 0

  /** `silent` updates the shown list in place: no skeleton, and a failure keeps the list */
  const fetchBooks = async (
    params?: RequestParams,
    { silent = false }: { silent?: boolean } = {}
  ): Promise<void> => {
    const request = ++latestRequest
    // Taking over from a request that shows the skeleton, this one has to finish its job
    const isSilent = silent && !isLoading.value
    let isWaitingForToken = false

    if (!isSilent) {
      isLoading.value = true
      error.value = null
    }

    try {
      const bookService = useBookService()
      const response = await bookService.getBooks(params)
      if (request !== latestRequest) return

      books.value = response.data
      meta.value = response.meta
    } catch (err: unknown) {
      if (request !== latestRequest) return
      // The access token expired: plugins/auth.client.ts refreshes it in the browser and loads
      // the list again, so the server sends the skeleton instead of an error
      if (import.meta.server && getApiErrorStatus(err) === 401) {
        isWaitingForToken = true
        return
      }
      const message = (err as Error)?.message || 'Error during fetching books'
      if (!isSilent) error.value = message
      console.error(message)
    } finally {
      if (request === latestRequest && !isWaitingForToken) isLoading.value = false
    }
  }

  /**
   * Update the newest action of the given type. After a re-parse a book has
   * several parsing actions, and only the newest one belongs to the running job.
   */
  const updateBookActionStatus = (
    bookId: BookId,
    actionType: string,
    newStatus: ActionStatus,
    errorMessage?: string | null
  ): void => {
    const book = books.value.find((b) => b.id === bookId)
    if (book) {
      if (!book.actions) {
        book.actions = []
      }

      const action = getLatestAction(book.actions, actionType)
      const nextErrorMessage = newStatus === 'failed' ? (errorMessage ?? action?.error_message ?? null) : null
      // The list picks the newest action by updated_at, and the other dates come from the
      // server clock: never older than any of them, even when the client clock is behind
      const newestKnown = Math.max(0, ...book.actions.map((item) => new Date(item.updated_at).getTime() || 0))
      const updatedAt = new Date(Math.max(Date.now(), newestKnown + 1)).toISOString()

      if (action) {
        action.status = newStatus
        action.updated_at = updatedAt
        action.error_message = nextErrorMessage
      } else {
        book.actions.unshift({
          id: Date.now(),
          type: actionType,
          status: newStatus,
          updated_at: updatedAt,
          error_message: nextErrorMessage
        })
      }
    }
  }

  return {
    books,
    meta,
    isLoading,
    error,
    fetchBooks,
    updateBookActionStatus
  }
})