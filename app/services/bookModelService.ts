import type { BookId } from '@/types/book'
import type { BookModel } from '@/types/bookModel'

export const useBookModelService = (): {
  getBookModel: (bookId: BookId) => Promise<BookModel>
} => {
  const api = useApi()

  const getBookModel = async (bookId: BookId, short = 1): Promise<BookModel> => {
    // A 404 (unknown book, someone else's book or a malformed id) is thrown to the caller
    return api.get<BookModel>(`/book/model/${encodeURIComponent(bookId)}`, { short });
  }

  return {
    getBookModel,
  }
}
