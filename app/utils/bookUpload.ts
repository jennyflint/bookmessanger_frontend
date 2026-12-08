/**
 * Size limits for uploaded books, per format, in MB. Checked before sending;
 * keep them in sync with the backend.
 */
export const BOOK_MAX_SIZE_MB: Readonly<Record<string, number>> = {
  epub: 5,
  fb2: 5,
  txt: 2,
}

/** For a format that is allowed but has no limit of its own: the strictest one */
const DEFAULT_BOOK_MAX_SIZE_MB = Math.min(...Object.values(BOOK_MAX_SIZE_MB))

const MB = 1024 * 1024

/** Lower-case extension of a file name, '' when there is none ("README", ".epub") */
export const getFileExtension = (fileName: string): string => {
  const dot = fileName.lastIndexOf('.')
  return dot > 0 ? fileName.slice(dot + 1).toLowerCase() : ''
}

export const getBookMaxSizeMb = (extension: string): number =>
  BOOK_MAX_SIZE_MB[extension] ?? DEFAULT_BOOK_MAX_SIZE_MB

export const getBookMaxSizeBytes = (extension: string): number => getBookMaxSizeMb(extension) * MB

/**
 * Formats with the same limit grouped together, in the order of `extensions`:
 * ['txt', 'epub', 'fb2'] -> [{ formats: ['txt'], size: 2 }, { formats: ['epub', 'fb2'], size: 5 }]
 */
export const groupBookSizeLimits = (extensions: readonly string[]): { formats: string[]; size: number }[] => {
  const groups: { formats: string[]; size: number }[] = []
  for (const extension of extensions) {
    const size = getBookMaxSizeMb(extension)
    const group = groups.find(item => item.size === size)
    if (group) group.formats.push(extension)
    else groups.push({ formats: [extension], size })
  }
  return groups
}
