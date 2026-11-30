import type { StockAvatar } from '~/types/avatar'
import type { CharacterGender } from '~/types/bookModel'

/**
 * Stock avatars that suit a character, as the backend picks them for the export:
 * those of its gender, or any of them for NEUT, for a character without a gender
 * and when there are none of its gender.
 */
export const getAvatarPool = (avatars: StockAvatar[], gender?: CharacterGender): StockAvatar[] => {
  const matching = avatars.filter((avatar) => avatar.gender === gender)
  return matching.length > 0 ? matching : avatars
}

/** Picks avatars one by one; an avatar repeats only when its whole pool is taken */
export const createAvatarPicker = (avatars: StockAvatar[]): ((gender?: CharacterGender) => string | null) => {
  const uses = new Map<string, number>()
  const countOf = (avatar: StockAvatar): number => uses.get(avatar.url) ?? 0

  return (gender) => {
    const [first, ...rest] = getAvatarPool(avatars, gender)
    if (!first) return null
    const picked = rest.reduce((best, avatar) => (countOf(avatar) < countOf(best) ? avatar : best), first)
    uses.set(picked.url, countOf(picked) + 1)
    return picked.url
  }
}
