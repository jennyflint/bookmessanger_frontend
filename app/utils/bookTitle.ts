/** Real file name without its extension ("alisa.epub" -> "alisa"), '' when unknown */
export const getBookTitle = (fileName?: string): string =>
  fileName ? fileName.replace(/\.[^./\\]+$/, '') : ''
