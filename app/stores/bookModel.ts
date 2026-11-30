import type { BookModel, CharacterModel } from "~/types/bookModel";
import type { StockAvatar } from "~/types/avatar";

export const useBookModelStore = defineStore('bookModel', () => {
  const bookModel = ref<BookModel | null>(null)
  const stockAvatars = ref<StockAvatar[]>([])
  const availableAvatars = computed<string[]>(() => stockAvatars.value.map(avatar => avatar.url))

  const setBookModel = (data: BookModel): void => {
    bookModel.value = data
  }

  const updateCharacterAvatar = (characterId: number, newAvatarUrl: string): void => {
    if (!bookModel.value) return

    const character = bookModel.value.characters.find(c => c.id === characterId)
    
    if (character) {
      character.avatar = newAvatarUrl
    } else {
      console.warn(`Character with ID ${characterId} not found`)
    }
  }

  const getCharacterAvatar = (characterId: number | null): string | null => {
    if (!bookModel.value || !characterId) return null
    const character = bookModel.value.characters.find(c => c.id === characterId)
    return character ? character.avatar : null
  }

  const setAvailableAvatars = (avatars: StockAvatar[]): void => {
    stockAvatars.value = avatars
  }

  const assignAvatarsToCharacters = (): void => {
    if (!bookModel.value || stockAvatars.value.length === 0) return

    const pickAvatar = createAvatarPicker(stockAvatars.value)

    bookModel.value.characters.forEach((character) => {
      character.avatar = pickAvatar(character.gender)
    })
  }

  const getCharactersByAvatar = (avatarUrl: string): CharacterModel[] => {
    if (!bookModel.value) return []
    return bookModel.value.characters.filter(c => c.avatar === avatarUrl)
  }

  /**
   * Gives every character that uses `avatarUrl` a random stock avatar of its
   * gender (or null when no stock avatars are loaded). Used after the user deletes
   * an uploaded avatar, whose URL stops working.
   */
  const replaceAvatarWithStock = (avatarUrl: string): void => {
    getCharactersByAvatar(avatarUrl).forEach((character) => {
      const pool = getAvatarPool(stockAvatars.value, character.gender)
      character.avatar = pool[Math.floor(Math.random() * pool.length)]?.url ?? null
    })
  }

  /** Characters for `POST /book/convert/{id}`, with avatars the backend accepts */
  const getPreparedCharacters = (): object[] => {
    if (!bookModel.value) return []

    const knownAvatars = [...availableAvatars.value, ...useUserAvatarsStore().avatars.map(avatar => avatar.url)]
    const allowedOrigins = new Set(
      knownAvatars.map(getAvatarOrigin).filter((origin): origin is string => origin !== null)
    )

    return bookModel.value.characters.map(character => ({
      id: character.id,
      name: character.name,
      avatar: sanitizeAvatarUrl(character.avatar, allowedOrigins)
    }))
  }

  const clearBookModel = (): void => {
    bookModel.value = null
    stockAvatars.value = []
  }

  return {
    bookModel,
    stockAvatars,
    availableAvatars,
    setBookModel,
    updateCharacterAvatar,
    getCharacterAvatar,
    setAvailableAvatars,
    assignAvatarsToCharacters,
    getCharactersByAvatar,
    replaceAvatarWithStock,
    getPreparedCharacters,
    clearBookModel
  }
})