import type {
  AvatarGender,
  DeleteAvatarResponse,
  StockAvatar,
  UserBookAvatar,
  UserBookAvatarList,
} from '@/types/avatar'

export const useAvatarService = (): {
  getAvatarList: (limit?: number, gender?: AvatarGender) => Promise<StockAvatar[]>
  getAvatarListByGender: (limit?: number) => Promise<StockAvatar[]>
  uploadAvatar: (file: File) => Promise<UserBookAvatar>
  getMyAvatars: () => Promise<UserBookAvatarList>
  deleteAvatar: (id: number) => Promise<DeleteAvatarResponse>
} => {
  const api = useApi()

  const getAvatarList = async (limit = 30, gender?: AvatarGender): Promise<StockAvatar[]> => {
    const response = await api.get<StockAvatar[]>('/avatar/list', {
      limit: clampListLimit(limit),
      ...(gender && { gender }),
    })
    return response ?? []
  }

  /**
   * Up to `limit` avatars of each gender, mixed. One unfiltered request could
   * return too few of a gender for a book with many characters of it.
   */
  const getAvatarListByGender = async (limit = 30): Promise<StockAvatar[]> => {
    const genders: AvatarGender[] = ['MASC', 'FEM', 'NONE']
    const lists = await Promise.all(genders.map((gender) => getAvatarList(limit, gender)))
    const longest = Math.max(...lists.map((list) => list.length))
    return Array.from({ length: longest }, (_, index) =>
      lists.flatMap((list) => list.slice(index, index + 1))
    ).flat()
  }

  const uploadAvatar = (file: File): Promise<UserBookAvatar> => {
    const formData = new FormData()
    formData.append('file', file)

    return api.post<UserBookAvatar>('/avatar/upload', formData)
  }

  const getMyAvatars = async (): Promise<UserBookAvatarList> => {
    const response = await api.get<UserBookAvatarList>('/avatar/my')
    return { items: response?.items ?? [] }
  }

  const deleteAvatar = (id: number): Promise<DeleteAvatarResponse> => {
    return api.delete<DeleteAvatarResponse>(`/avatar/my/${id}`)
  }

  return {
    getAvatarList,
    getAvatarListByGender,
    uploadAvatar,
    getMyAvatars,
    deleteAvatar,
  }
}
