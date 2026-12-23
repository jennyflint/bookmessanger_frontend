import type { BookModel, CharacterModel } from "~/types/bookModel";
import type { StockAvatar } from "~/types/avatar";
import type { BookId, ExportCharacter } from "~/types/book";

export const useBookModelStore = defineStore('bookModel', () => {
  const bookModel = ref<BookModel | null>(null)
  /** Book the model belongs to: the store outlives the book page */
  const bookId = ref<BookId | null>(null)
  /** Avatars are handed out once per loaded model, so the user's choices are not re-rolled */
  const areAvatarsAssigned = ref(false)
  const stockAvatars = ref<StockAvatar[]>([])
  const availableAvatars = computed<string[]>(() => stockAvatars.value.map(avatar => avatar.url))

  const setBookModel = (data: BookModel, id: BookId): void => {
    bookModel.value = data
    bookId.value = id
    areAvatarsAssigned.value = false
  }

  /** True when the store already holds the model of this book (with the user's edits) */
  const hasBookModel = (id: BookId): boolean => bookId.value === id && bookModel.value !== null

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

  /** Hands out stock avatars once per loaded model; later calls keep the user's choices */
  const assignAvatarsToCharacters = (): void => {
    if (!bookModel.value || stockAvatars.value.length === 0 || areAvatarsAssigned.value) return

    const pickAvatar = createAvatarPicker(stockAvatars.value)

    bookModel.value.characters.forEach((character) => {
      character.avatar = pickAvatar(character.gender)
    })
    areAvatarsAssigned.value = true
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

  /**
   * Characters for `POST /book/convert/{id}`, with avatars the backend accepts.
   * Empty unless the loaded model is of `forBookId`: an export started from the book list
   * must never send the characters of another book opened earlier.
   * A character without a usable avatar is left out: the backend requires one and answers
   * 422 for the whole export, while a missing character just stays as the book has it.
   */
  const getPreparedCharacters = (forBookId: BookId): ExportCharacter[] => {
    if (!bookModel.value || bookId.value !== forBookId) return []

    const knownAvatars = [...availableAvatars.value, ...useUserAvatarsStore().avatars.map(avatar => avatar.url)]
    const allowedOrigins = new Set(
      knownAvatars.map(getAvatarOrigin).filter((origin): origin is string => origin !== null)
    )

    return bookModel.value.characters.flatMap(({ id, name, avatar }) => {
      const url = sanitizeAvatarUrl(avatar, allowedOrigins)
      return url ? [{ id, name, avatar: url }] : []
    })
  }

  const clearBookModel = (): void => {
    bookModel.value = null
    bookId.value = null
    areAvatarsAssigned.value = false
    stockAvatars.value = []
  }

  return {
    bookModel,
    bookId,
    stockAvatars,
    availableAvatars,
    setBookModel,
    hasBookModel,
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