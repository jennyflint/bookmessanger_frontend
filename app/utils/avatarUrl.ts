/**
 * `POST /book/convert/{id}` accepts `characters[].avatar` only when it is exactly on the
 * backend APP_URL origin, i.e. a URL that `/avatar/list` or `/avatar/my` returned.
 * Another host, another port or `user@host` is a 422 for the whole export.
 */

/** Origin of an http(s) URL without credentials, or null when the URL cannot be an avatar */
export const getAvatarOrigin = (value: string): string | null => {
  try {
    const url = new URL(value)
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null
    if (url.username || url.password) return null
    return url.origin
  } catch {
    return null
  }
}

/**
 * The avatar when the backend will accept it, otherwise null (the character is then
 * left out of the export request). `allowedOrigins` are the origins of the avatar lists the
 * backend returned; while none is loaded, only the URL shape is checked.
 */
export const sanitizeAvatarUrl = (value: string | null, allowedOrigins: ReadonlySet<string>): string | null => {
  if (!value) return null
  const origin = getAvatarOrigin(value)
  if (!origin) return null
  if (allowedOrigins.size > 0 && !allowedOrigins.has(origin)) return null
  return value
}
