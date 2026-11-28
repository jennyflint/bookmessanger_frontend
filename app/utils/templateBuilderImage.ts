/**
 * Background picture for the constructor.
 * The picture is embedded in the template as a data URL, so it is shrunk first:
 * a full-size photo would make every exported book several megabytes heavier.
 */

export const TEMPLATE_BUILDER_IMAGE_TYPES: readonly string[] = ['image/png', 'image/jpeg', 'image/webp']

export const TEMPLATE_BUILDER_IMAGE_ACCEPT = TEMPLATE_BUILDER_IMAGE_TYPES.join(',')

/** Limit for the file the user picks */
export const MAX_SOURCE_IMAGE_BYTES = 10 * 1024 * 1024

/** Limit for the embedded result (base64 length) */
const MAX_RESULT_LENGTH = 1.5 * 1024 * 1024

/** Longest side after shrinking */
const MAX_SIDE = 1920

/** Small files are embedded as they are: tiles and patterns stay pixel-perfect */
const KEEP_AS_IS_BYTES = 300 * 1024

const JPEG_QUALITY = 0.82

export type TemplateBuilderImageError = 'invalid_type' | 'too_large' | 'unreadable'

export class TemplateBuilderImageException extends Error {
  constructor(public readonly reason: TemplateBuilderImageError) {
    super(reason)
  }
}

const readAsDataUrl = (file: Blob): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (): void => resolve(String(reader.result))
    reader.onerror = (): void => reject(new TemplateBuilderImageException('unreadable'))
    reader.readAsDataURL(file)
  })

const loadImage = (src: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = (): void => resolve(img)
    img.onerror = (): void => reject(new TemplateBuilderImageException('unreadable'))
    img.src = src
  })

const hasTransparency = (ctx: CanvasRenderingContext2D, width: number, height: number): boolean => {
  const { data } = ctx.getImageData(0, 0, width, height)
  for (let i = 3; i < data.length; i += 4) {
    if ((data[i] ?? 255) < 255) return true
  }
  return false
}

/** Checks, shrinks and encodes the picked file. Throws TemplateBuilderImageException. */
export const prepareTemplateBuilderImage = async (file: File): Promise<string> => {
  if (!TEMPLATE_BUILDER_IMAGE_TYPES.includes(file.type)) {
    throw new TemplateBuilderImageException('invalid_type')
  }
  if (file.size > MAX_SOURCE_IMAGE_BYTES) {
    throw new TemplateBuilderImageException('too_large')
  }

  const original = await readAsDataUrl(file)
  const img = await loadImage(original)

  const scale = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight))
  if (scale === 1 && file.size <= KEEP_AS_IS_BYTES) {
    return original
  }

  const width = Math.max(1, Math.round(img.naturalWidth * scale))
  const height = Math.max(1, Math.round(img.naturalHeight * scale))
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height

  const ctx = canvas.getContext('2d')
  if (!ctx) throw new TemplateBuilderImageException('unreadable')
  ctx.drawImage(img, 0, 0, width, height)

  // JPEG is much smaller for photos, PNG keeps transparent areas
  const keepAlpha = file.type !== 'image/jpeg' && hasTransparency(ctx, width, height)
  const result = keepAlpha
    ? canvas.toDataURL('image/png')
    : canvas.toDataURL('image/jpeg', JPEG_QUALITY)

  if (result.length > MAX_RESULT_LENGTH) {
    throw new TemplateBuilderImageException('too_large')
  }
  return result
}
