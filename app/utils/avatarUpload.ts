/**
 * Client-side rules for user avatar uploads.
 * PNG, JPEG and WebP: book export embeds all three. The file input `accept`
 * and the validation both read from this list.
 */
export const ALLOWED_AVATAR_TYPES: readonly string[] = ['image/png', 'image/jpeg', 'image/webp']

/** Same limit as the backend (2 MB), checked before sending */
export const MAX_AVATAR_SIZE_BYTES = 2 * 1024 * 1024

/** Value for `<input type="file" accept>` */
export const AVATAR_ACCEPT = ALLOWED_AVATAR_TYPES.join(',')

/** Human-readable formats for messages, e.g. "PNG" or "PNG, JPEG, WEBP" */
export const AVATAR_FORMATS_LABEL = ALLOWED_AVATAR_TYPES
  .map((type) => type.replace('image/', '').toUpperCase())
  .join(', ')

export const MAX_AVATAR_SIZE_LABEL = `${MAX_AVATAR_SIZE_BYTES / (1024 * 1024)} MB`

export type AvatarFileError = 'invalid_type' | 'too_large'

/** Returns why the file cannot be uploaded, or null when it is fine. */
export const validateAvatarFile = (file: File): AvatarFileError | null => {
  if (!ALLOWED_AVATAR_TYPES.includes(file.type)) return 'invalid_type'
  if (file.size > MAX_AVATAR_SIZE_BYTES) return 'too_large'
  return null
}
