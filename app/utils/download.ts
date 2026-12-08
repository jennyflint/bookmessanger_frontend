/**
 * File name from a Content-Disposition header, or null when there is none.
 *
 * `filename*=UTF-8''...` (RFC 6266 / 5987) is preferred: FastAPI/Starlette sends a
 * non-ASCII name (a Cyrillic book title) only in that form. `filename="..."` is the fallback.
 */
export const getContentDispositionFileName = (header: string | null | undefined): string | null => {
  if (!header) return null

  const extended = /(?:^|;)\s*filename\*\s*=\s*([^;]+)/i.exec(header)?.[1]?.trim().replace(/^"(.*)"$/, '$1')
  const encoded = extended ? /^[\w!#$%&+^`{|}~-]*'[^']*'(.+)$/.exec(extended)?.[1] : undefined
  if (encoded) {
    try {
      const name = cleanFileName(decodeURIComponent(encoded))
      if (name) return name
    } catch {
      // Malformed percent-encoding: fall back to the plain parameter
    }
  }

  const plain = /(?:^|;)\s*filename\s*=\s*(?:"((?:\\.|[^"\\])*)"|([^;]*))/i.exec(header)
  const raw = plain?.[1] !== undefined ? plain[1].replace(/\\(.)/g, '$1') : plain?.[2]
  return cleanFileName(raw ?? '') || null
}

/** No folders in a saved file name */
const cleanFileName = (name: string): string => name.replace(/[/\\]/g, '_').trim()

/**
 * Revokes a blob URL once the browser has started the download. Revoking it right after
 * `click()` can cancel the download in some browsers (older Safari and Firefox).
 */
export const revokeObjectUrlLater = (url: string): void => {
  setTimeout(() => URL.revokeObjectURL(url), 30_000)
}
