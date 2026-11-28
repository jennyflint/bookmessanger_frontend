import type { AvatarItems } from '@/types/avatar'
import type { BookId, DownloadBookParams, DownloadBook } from '~/types/book'
import type { DownloadListSortField, PaginatedResponse, RequestParams } from '~/types/api'
export const useDownloadService = (): {
  downloadBookStart: (bookId: BookId, params: DownloadBookParams) => Promise<AvatarItems>
  getDownloadBookList: (
    bookId: BookId,
    params?: RequestParams<DownloadListSortField>
  ) => Promise<PaginatedResponse<DownloadBook>>
  downloadCompleteBook: (bookId: BookId, downloadId: number) => Promise<void>
  deleteDownloadBook: (bookId: BookId, downloadId: number) => Promise<string>
} => {
  const api = useApi()

  const downloadBookStart = async (
    bookId: BookId,
    params: DownloadBookParams
  ): Promise<AvatarItems> => {
    const response = await api.post<AvatarItems>(`/book/convert/${encodeURIComponent(bookId)}`, params)
    return response || {}
  }

  const getDownloadBookList = async (
    bookId: BookId,
    params?: RequestParams<DownloadListSortField>
  ): Promise<PaginatedResponse<DownloadBook>> => {
    const response = await api.get<PaginatedResponse<DownloadBook>>(
      `/book/list/download/${encodeURIComponent(bookId)}`,
      normalizeListParams(params) as Record<string, unknown> | undefined
    )
    return {
      data: response?.data || [],
      meta: response?.meta || {
        total: 0,
        limit: 10,
        offset: 0
      }
    }
  }

  const downloadCompleteBook = async (bookId: BookId, downloadId: number): Promise<void> => {
    await api.download(`/book/download/${encodeURIComponent(bookId)}/item/${downloadId}`)
  }
  const deleteDownloadBook = async (bookId: BookId, downloadId: number): Promise<string> => {
    const response = await api.delete<string>(`/book/delete/${encodeURIComponent(bookId)}/item/${downloadId}`)
    return response || ''
  }

  return {
    downloadBookStart,
    getDownloadBookList,
    downloadCompleteBook,
    deleteDownloadBook
  }
}
