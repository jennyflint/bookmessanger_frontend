import type {
  TemplateBuilderBackgroundMode,
  TemplateBuilderBubblePadding,
  TemplateBuilderBubbleTail,
  TemplateBuilderConfig,
  TemplateBuilderGradient,
  TemplateBuilderGradientType,
  TemplateBuilderImageSize,
  TemplateBuilderNamePosition,
  TemplateBuilderPattern,
  TemplateBuilderPresetId,
  TemplateBuilderSystemStyle
} from '@/types/templateBuilder'

/** Google Fonts with Cyrillic support: family -> CSS fallback stack */
export const TEMPLATE_BUILDER_FONTS: Record<string, string> = {
  'Inter': 'system-ui, -apple-system, sans-serif',
  'Roboto': 'system-ui, -apple-system, sans-serif',
  'Nunito': 'system-ui, -apple-system, sans-serif',
  'Montserrat': 'system-ui, -apple-system, sans-serif',
  'Rubik': 'system-ui, -apple-system, sans-serif',
  'Comfortaa': 'system-ui, sans-serif',
  'Literata': 'Georgia, serif',
  'Lora': 'Georgia, serif',
  'Merriweather': 'Georgia, serif',
  'PT Serif': 'Georgia, serif',
  'Playfair Display': 'Georgia, serif',
  'Caveat': 'cursive',
  'Neucha': 'cursive',
  'Marck Script': 'cursive',
  'JetBrains Mono': 'ui-monospace, monospace',
  'Ubuntu Mono': 'ui-monospace, monospace'
}

export const TEMPLATE_BUILDER_PATTERNS: TemplateBuilderPattern[] = [
  'none', 'dots', 'grid', 'lines', 'diagonal', 'checks', 'doodles', 'custom'
]

export const TEMPLATE_BUILDER_BUBBLE_PADDINGS: TemplateBuilderBubblePadding[] = ['compact', 'normal', 'roomy']

export const TEMPLATE_BUILDER_BUBBLE_TAILS: TemplateBuilderBubbleTail[] = ['corner', 'tail']

export const TEMPLATE_BUILDER_NAME_POSITIONS: TemplateBuilderNamePosition[] = ['above', 'inside']

export const TEMPLATE_BUILDER_SYSTEM_STYLES: TemplateBuilderSystemStyle[] = ['card', 'compact']

export const TEMPLATE_BUILDER_BACKGROUND_MODES: TemplateBuilderBackgroundMode[] = ['color', 'gradient', 'image']

export const TEMPLATE_BUILDER_GRADIENT_TYPES: TemplateBuilderGradientType[] = ['linear', 'radial']

/** Ready gradients for one click; the user can tune them afterwards */
export const TEMPLATE_BUILDER_GRADIENT_SWATCHES: Omit<TemplateBuilderGradient, 'type' | 'angle'>[] = [
  { from: '#fdfcfb', via: '#fbe9d7', useVia: false, to: '#e2d1c3' },
  { from: '#e0f2fe', via: '#ede9fe', useVia: true, to: '#fce7f3' },
  { from: '#d4fc79', via: '#b5f0a0', useVia: false, to: '#96e6a1' },
  { from: '#ffecd2', via: '#fdd5c0', useVia: false, to: '#fcb69f' },
  { from: '#0f2027', via: '#203a43', useVia: true, to: '#2c5364' },
  { from: '#1a1a2e', via: '#3a1c71', useVia: true, to: '#d76d77' },
  { from: '#141e30', via: '#1f2d45', useVia: false, to: '#243b55' },
  { from: '#232526', via: '#2f3133', useVia: false, to: '#414345' }
]

export const TEMPLATE_BUILDER_IMAGE_SIZES: TemplateBuilderImageSize[] = ['cover', 'contain', 'tile']

const DEFAULT_FONT = 'Inter'

const lightPreset: TemplateBuilderConfig = {
  page: {
    background: '#fafafa',
    backgroundMode: 'color',
    gradient: {
      type: 'linear',
      angle: 160,
      from: '#fafafa',
      via: '#eef2ff',
      useVia: false,
      to: '#e0e7ff'
    },
    pattern: 'dots',
    patternColor: '#e5e5e5',
    patternSvg: '',
    backgroundImage: '',
    backgroundImageSize: 'cover',
    backgroundOverlay: 0,
    text: '#171717',
    fontFamily: 'Inter',
    fontWeight: 500
  },
  chat: { maxWidth: 680, messageGap: 24 },
  bubble: {
    fontSize: 19,
    lineHeight: 1.6,
    radius: 20,
    tailRadius: 4,
    shadow: true,
    padding: 'normal',
    tail: 'corner',
    left: { background: '#ffffff', text: '#171717', border: '#ededed' },
    right: { background: '#171717', text: '#ffffff', border: '#171717' }
  },
  name: {
    fontSize: 11,
    uppercase: true,
    position: 'above',
    colors: ['#4f46e5', '#0284c7', '#059669', '#d97706', '#db2777', '#7c3aed', '#475569']
  },
  system: {
    background: '#f4f4f5',
    text: '#525252',
    border: '#e4e4e7',
    italic: false,
    radius: 12,
    style: 'card'
  },
  meta: { leftText: '#71717a', rightText: '#a1a1aa', dashed: true, divider: true },
  avatar: {
    size: 40,
    background: '#ffffff',
    border: '#ededed',
    rounded: true,
    fallbackEmojis: ['✨', '💬', '✌️', '🔮', '🌊', '⚡', '🛸', '🎯', '🪐']
  },
  reactions: {
    enabled: true,
    chance: 5,
    background: '#ffffff',
    border: '#e4e4e7',
    emojis: ['❤️', '🔥', '👏', '😂', '👀', '💯', '✨']
  }
}

const darkPreset: TemplateBuilderConfig = {
  page: {
    background: '#0f172a',
    backgroundMode: 'color',
    gradient: {
      type: 'linear',
      angle: 160,
      from: '#0f172a',
      via: '#1e1b4b',
      useVia: false,
      to: '#312e81'
    },
    pattern: 'none',
    patternColor: '#1e293b',
    patternSvg: '',
    backgroundImage: '',
    backgroundImageSize: 'cover',
    backgroundOverlay: 0,
    text: '#e2e8f0',
    fontFamily: 'Inter',
    fontWeight: 500
  },
  chat: { maxWidth: 680, messageGap: 24 },
  bubble: {
    fontSize: 19,
    lineHeight: 1.6,
    radius: 18,
    tailRadius: 5,
    shadow: false,
    padding: 'normal',
    tail: 'corner',
    left: { background: '#1e293b', text: '#e2e8f0', border: '#334155' },
    right: { background: '#4338ca', text: '#ffffff', border: '#4338ca' }
  },
  name: {
    fontSize: 13,
    uppercase: false,
    position: 'above',
    colors: ['#a5b4fc', '#7dd3fc', '#6ee7b7', '#fcd34d', '#f9a8d4', '#c4b5fd', '#cbd5e1']
  },
  system: {
    background: '#111c33',
    text: '#94a3b8',
    border: '#334155',
    italic: true,
    radius: 14,
    style: 'card'
  },
  meta: { leftText: '#94a3b8', rightText: '#c7d2fe', dashed: true, divider: true },
  avatar: {
    size: 42,
    background: '#334155',
    border: '#475569',
    rounded: true,
    fallbackEmojis: ['🌙', '⭐', '🪐', '🌌', '🔭', '☄️', '🛰️', '🌠', '💫']
  },
  reactions: {
    enabled: true,
    chance: 5,
    background: '#1e293b',
    border: '#334155',
    emojis: ['💜', '🔥', '👏', '😂', '👀', '💯', '✨']
  }
}

const warmPreset: TemplateBuilderConfig = {
  page: {
    background: '#17110d',
    backgroundMode: 'color',
    gradient: {
      type: 'linear',
      angle: 180,
      from: '#17110d',
      via: '#2a1a10',
      useVia: false,
      to: '#3b2414'
    },
    pattern: 'none',
    patternColor: '#231a13',
    patternSvg: '',
    backgroundImage: '',
    backgroundImageSize: 'cover',
    backgroundOverlay: 0,
    text: '#e3cfb4',
    fontFamily: 'Literata',
    fontWeight: 400
  },
  chat: { maxWidth: 680, messageGap: 28 },
  bubble: {
    fontSize: 19,
    lineHeight: 1.65,
    radius: 18,
    tailRadius: 5,
    shadow: false,
    padding: 'normal',
    tail: 'corner',
    left: { background: '#231a13', text: '#e3cfb4', border: '#3d2e22' },
    right: { background: '#34241a', text: '#f0dcc0', border: '#4a3526' }
  },
  name: {
    fontSize: 13,
    uppercase: false,
    position: 'above',
    colors: ['#e8a76c', '#d9c07a', '#d98c7e', '#b5c08a', '#d4a0b4', '#c9b29a', '#e6c29a']
  },
  system: {
    background: '#1e1610',
    text: '#c2a98a',
    border: '#3d2e22',
    italic: true,
    radius: 14,
    style: 'card'
  },
  meta: { leftText: '#a88f72', rightText: '#b89c7c', dashed: false, divider: true },
  avatar: {
    size: 42,
    background: '#47352a',
    border: '#3d2e22',
    rounded: true,
    fallbackEmojis: ['🔥', '🕯️', '🍂', '☕', '📖', '🌰', '🍁', '🏮', '🧡']
  },
  reactions: {
    enabled: true,
    chance: 5,
    background: '#231a13',
    border: '#3d2e22',
    emojis: ['🧡', '🔥', '☕', '🍂', '😊', '👍', '✨']
  }
}

const cartoonPreset: TemplateBuilderConfig = {
  page: {
    background: '#fff7d6',
    backgroundMode: 'color',
    gradient: {
      type: 'linear',
      angle: 135,
      from: '#fff7d6',
      via: '#ffe8cc',
      useVia: false,
      to: '#ffd8e4'
    },
    pattern: 'grid',
    patternColor: '#f5e6a8',
    patternSvg: '',
    backgroundImage: '',
    backgroundImageSize: 'cover',
    backgroundOverlay: 0,
    text: '#2b2118',
    fontFamily: 'Nunito',
    fontWeight: 700
  },
  chat: { maxWidth: 680, messageGap: 26 },
  bubble: {
    fontSize: 19,
    lineHeight: 1.55,
    radius: 24,
    tailRadius: 6,
    shadow: true,
    padding: 'normal',
    tail: 'corner',
    left: { background: '#ffffff', text: '#2b2118', border: '#2b2118' },
    right: { background: '#ffd43b', text: '#2b2118', border: '#2b2118' }
  },
  name: {
    fontSize: 13,
    uppercase: true,
    position: 'above',
    colors: ['#c92a2a', '#0b7285', '#b02000', '#4c00b0', '#a61e4d', '#085b2e', '#5f3dc4']
  },
  system: {
    background: '#ffe8cc',
    text: '#5c3d1e',
    border: '#2b2118',
    italic: false,
    radius: 16,
    style: 'card'
  },
  meta: { leftText: '#7a6450', rightText: '#6b5300', dashed: true, divider: true },
  avatar: {
    size: 44,
    background: '#ffec99',
    border: '#2b2118',
    rounded: true,
    fallbackEmojis: ['🧸', '🍭', '🍌', '🖍️', '🍦', '🍩', '🧃', '🛹', '🎈']
  },
  reactions: {
    enabled: true,
    chance: 8,
    background: '#ffffff',
    border: '#2b2118',
    emojis: ['🖍️', '🍭', '🍩', '🎈', '🍌', '🧃', '✨']
  }
}

export const TEMPLATE_BUILDER_PRESETS: Record<TemplateBuilderPresetId, TemplateBuilderConfig> = {
  light: lightPreset,
  dark: darkPreset,
  warm: warmPreset,
  cartoon: cartoonPreset
}

/** Constructor templates are sent as "custom-{id}"; null for a standard template */
export const parseCustomTemplateId = (value: string): number | null => {
  const match = /^custom-(\d+)$/.exec(value)
  return match ? Number(match[1]) : null
}

/** Deep copy, so editing the config never mutates a preset */
export const cloneTemplateBuilderConfig = (config: TemplateBuilderConfig): TemplateBuilderConfig =>
  JSON.parse(JSON.stringify(config)) as TemplateBuilderConfig

export const createDefaultTemplateBuilderConfig = (
  preset: TemplateBuilderPresetId = 'light'
): TemplateBuilderConfig => cloneTemplateBuilderConfig(TEMPLATE_BUILDER_PRESETS[preset])

/**
 * Fills the gaps of a config restored from storage with the default values,
 * so an old draft keeps working after new options are added.
 */
export const mergeTemplateBuilderConfig = (value: unknown): TemplateBuilderConfig => {
  const base = createDefaultTemplateBuilderConfig()
  if (!value || typeof value !== 'object') return base

  const source = value as Record<string, unknown>
  const merged = base as unknown as Record<string, Record<string, unknown>>

  Object.keys(merged).forEach((section) => {
    const part = source[section]
    if (part && typeof part === 'object' && !Array.isArray(part)) {
      merged[section] = { ...merged[section], ...(part as Record<string, unknown>) }
    }
  })

  const page = source.page as Record<string, unknown> | undefined
  const gradient = page?.gradient
  base.page.gradient = {
    ...createDefaultTemplateBuilderConfig().page.gradient,
    ...(gradient && typeof gradient === 'object' ? gradient as Partial<TemplateBuilderGradient> : {})
  }
  // Drafts made before the mode switch: a picture meant the picture mode
  if (!page?.backgroundMode) {
    base.page.backgroundMode = base.page.backgroundImage ? 'image' : 'color'
  }

  return base
}

/* ===== Sanitizing: user values end up inside CSS and JS ===== */

const HEX_COLOR = /^#(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i

const color = (value: string, fallback: string): string => (HEX_COLOR.test(value) ? value : fallback)

const num = (value: number, min: number, max: number, fallback: number): number => {
  if (typeof value !== 'number' || Number.isNaN(value)) return fallback
  return Math.min(max, Math.max(min, value))
}

/** Only an inline base64 picture: nothing that can break out of CSS url() or load a remote file */
const DATA_IMAGE = /^data:image\/(?:png|jpeg|webp|gif);base64,[A-Za-z0-9+/]+={0,2}$/

const image = (value: string): string => (typeof value === 'string' && DATA_IMAGE.test(value) ? value : '')

/**
 * Own keys only: `in` also sees prototype keys such as "constructor".
 * Same check as Object.hasOwn, which iOS Safari before 15.4 does not have.
 */
const hasOwn = (object: object, key: string): boolean => Object.prototype.hasOwnProperty.call(object, key)

const font = (value: string): string =>
  (typeof value === 'string' && hasOwn(TEMPLATE_BUILDER_FONTS, value) ? value : DEFAULT_FONT)

/** JSON that is safe to put inside a <script> tag */
const jsLiteral = (value: unknown): string =>
  JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')

const cleanList = (items: string[], fallback: string[], maxLength: number): string[] => {
  const list = (Array.isArray(items) ? items : [])
    .map(item => String(item).trim().slice(0, maxLength))
    .filter(Boolean)
  return list.length ? list : fallback
}

/** "#rrggbb" + alpha 0..1 -> "rgba(...)", used for soft shadows */
const alpha = (hex: string, opacity: number): string => {
  let value = hex.replace('#', '')
  if (value.length === 3 || value.length === 4) {
    value = value.split('').map(c => c + c).join('')
  }
  const r = parseInt(value.slice(0, 2), 16)
  const g = parseInt(value.slice(2, 4), 16)
  const b = parseInt(value.slice(4, 6), 16)
  return `rgba(${r}, ${g}, ${b}, ${opacity})`
}

const gradientCss = (gradient: TemplateBuilderGradient, fallback: string): string => {
  const from = color(gradient.from, fallback)
  const to = color(gradient.to, fallback)
  const stops = gradient.useVia ? `${from}, ${color(gradient.via, fallback)}, ${to}` : `${from}, ${to}`

  return gradient.type === 'radial'
    ? `radial-gradient(circle at center, ${stops})`
    : `linear-gradient(${num(gradient.angle, 0, 360, 180)}deg, ${stops})`
}

/**
 * The picture is fixed to the screen, so a long chat does not stretch it to the whole page height.
 * The page colour is laid over it with the chosen opacity.
 */
const backgroundImageCss = (
  dataUrl: string,
  size: TemplateBuilderImageSize,
  overlayColor: string
): string => {
  const sizeCss = size === 'tile'
    ? 'background-size: auto;\n    background-repeat: repeat;'
    : `background-size: ${size === 'contain' ? 'contain' : 'cover'};\n    background-repeat: no-repeat;`

  return `background-image: linear-gradient(${overlayColor}, ${overlayColor}), url("${dataUrl}");
    ${sizeCss}
    background-position: center center;
    background-attachment: fixed;`
}

const diagonalImage = (patternColor: string): string =>
  `repeating-linear-gradient(45deg, ${patternColor} 0 1px, transparent 1px 14px)`

const checksImage = (patternColor: string): string =>
  `conic-gradient(${patternColor} 25%, transparent 0 50%, ${patternColor} 0 75%, transparent 0)`

/**
 * Messenger-like wallpaper: small outline drawings in the pattern colour.
 * An inline SVG, so the export loads nothing; the colour is a checked hex value.
 */
const doodlesImage = (patternColor: string): string =>
  `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140' fill='none' stroke='${patternColor.replace('#', '%23')}' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'%3E`
  + "%3Cpath d='M22 14l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z'/%3E"
  + "%3Cpath d='M92 30c-7-4.5-10-8-10-11.5a5 5 0 0 1 10-1 5 5 0 0 1 10 1c0 3.5-3 7-10 11.5z'/%3E"
  + "%3Ccircle cx='60' cy='62' r='6'/%3E%3Ccircle cx='122' cy='40' r='1.8'/%3E"
  + "%3Cpath d='M100 78q5-7 10 0t10 0t10 0'/%3E"
  + "%3Cpath d='M14 86h20a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H24l-6 5v-5h-4a4 4 0 0 1-4-4V90a4 4 0 0 1 4-4z'/%3E"
  + "%3Cpath d='M118 116v10M113 121h10'/%3E"
  + "%3Cpath d='M66 118a8 8 0 1 0 8 11 6.5 6.5 0 1 1-8-11z'/%3E%3C/svg%3E\")"

/**
 * A wallpaper drawn by the AI generator: an SVG fragment for a 160x160 tile, kept
 * only as simple outline shapes with geometry attributes. It is shown as a CSS
 * background image (which never runs scripts or loads anything) and is rebuilt
 * from the parsed shapes, so nothing else from the input survives.
 */
const PATTERN_TILE = 160
const PATTERN_SVG_MAX_INPUT = 8000
const PATTERN_SVG_MAX_OUTPUT = 12000
const PATTERN_SVG_MAX_SHAPES = 80
const PATTERN_SVG_MAX_DEPTH = 3
const PATTERN_SVG_SHAPES = ['path', 'circle', 'ellipse', 'rect', 'line', 'polyline', 'polygon']
const PATTERN_SVG_ATTRIBUTES = [
  'd', 'cx', 'cy', 'r', 'rx', 'ry', 'x', 'y', 'width', 'height', 'x1', 'y1', 'x2', 'y2', 'points', 'transform'
]
const SVG_TAG = /<[ \t\n\r]*(\/?)[ \t\n\r]*([a-zA-Z]+)((?:[ \t\n\r]+[a-zA-Z][a-zA-Z0-9:-]*[ \t\n\r]*=[ \t\n\r]*(?:"[^"<>]*"|'[^'<>]*'))*)[ \t\n\r]*(\/?)[ \t\n\r]*>/g
const SVG_ATTRIBUTE = /([a-zA-Z][a-zA-Z0-9:-]*)[ \t\n\r]*=[ \t\n\r]*(?:"([^"<>]*)"|'([^'<>]*)')/g
const SVG_VALUE = /^[-+0-9a-zA-Z., \t\n\r()]{1,2000}$/
const SVG_SPACE = /[ \t\n\r]+/g

const svgAttributes = (text: string): string => {
  let result = ''
  const seen = new Set<string>()
  for (const match of text.matchAll(SVG_ATTRIBUTE)) {
    const name = match[1] as string
    const raw = match[2] ?? match[3] ?? ''
    if (!PATTERN_SVG_ATTRIBUTES.includes(name) || seen.has(name) || !SVG_VALUE.test(raw)) {
      continue
    }
    const value = raw.replace(SVG_SPACE, ' ').trim()
    if (!value) {
      continue
    }
    seen.add(name)
    result += ` ${name}='${value}'`
  }
  return result
}

/** The shapes of an AI-drawn wallpaper, or '' when the input is not just simple shapes */
export const sanitizeTemplatePatternSvg = (value: unknown): string => {
  if (typeof value !== 'string' || value.length > PATTERN_SVG_MAX_INPUT) {
    return ''
  }
  const parts: string[] = []
  let depth = 0
  let shapes = 0
  let position = 0
  for (const match of value.matchAll(SVG_TAG)) {
    if (value.slice(position, match.index).replace(SVG_SPACE, '')) {
      return ''
    }
    position = match.index + match[0].length
    const [, closing, tag, attributes = '', selfClosing] = match as unknown as [string, string, string, string, string]
    if (tag === 'svg') {
      continue
    }
    if (tag === 'g') {
      if (closing) {
        if (depth > 0) {
          parts.push('</g>')
          depth -= 1
        }
      } else if (!selfClosing) {
        if (depth >= PATTERN_SVG_MAX_DEPTH) {
          return ''
        }
        parts.push(`<g${svgAttributes(attributes)}>`)
        depth += 1
      }
      continue
    }
    if (!PATTERN_SVG_SHAPES.includes(tag)) {
      return ''
    }
    if (closing) {
      continue
    }
    shapes += 1
    if (shapes > PATTERN_SVG_MAX_SHAPES) {
      return ''
    }
    parts.push(`<${tag}${svgAttributes(attributes)}/>`)
  }
  if (value.slice(position).replace(SVG_SPACE, '')) {
    return ''
  }
  parts.push('</g>'.repeat(depth))
  const result = parts.join('')
  return shapes && result.length <= PATTERN_SVG_MAX_OUTPUT ? result : ''
}

const customImage = (patternColor: string, shapes: string): string => {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${PATTERN_TILE}' height='${PATTERN_TILE}' `
    + `viewBox='0 0 ${PATTERN_TILE} ${PATTERN_TILE}' fill='none' stroke='${patternColor}' stroke-width='1.5' `
    + `stroke-linecap='round' stroke-linejoin='round'>${shapes}</svg>`
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
}

/** Inner padding of a bubble: desktop, phones, small phones */
const BUBBLE_PADDINGS: Record<TemplateBuilderBubblePadding, [string, string, string]> = {
  compact: ['8px 12px', '7px 11px', '6px 10px'],
  normal: ['14px 18px', '10px 14px', '9px 12px'],
  roomy: ['18px 24px', '14px 18px', '12px 15px']
}

/**
 * CSS of the options that change the default look. Placed at the end of the
 * styles, so it overrides the base rules; empty for the default options.
 */
const optionsCss = (options: {
  tail: boolean
  tailRadius: number
  leftBg: string
  rightBg: string
  nameInside: boolean
  rightText: string
  systemCompact: boolean
  fontSize: number
  gap: number
  metaDivider: boolean
}): string => {
  const parts: string[] = []

  if (options.tail) {
    parts.push(`/* ===== Bubble tails: on the last reply of a group ===== */
.left .bubble::before,
.right .bubble::before {
    content: "";
    position: absolute;
    bottom: -1px;
    width: 8px;
    height: 14px;
}

.left .bubble::before {
    left: -7px;
    background: ${options.leftBg};
    clip-path: path('M8 0V14H0C4 12.5 7 8 8 0Z');
}

.right .bubble::before {
    right: -7px;
    background: ${options.rightBg};
    clip-path: path('M0 0V14H8C4 12.5 1 8 0 0Z');
}

.msg.group-next .bubble::before { display: none; }
.msg.group-next.left .bubble { border-bottom-left-radius: ${options.tailRadius}px; }
.msg.group-next.right .bubble { border-bottom-right-radius: ${options.tailRadius}px; }`)
  }

  if (options.nameInside) {
    parts.push(`/* ===== Names inside the bubbles ===== */
.bubble > .name,
.msg.long .bubble > .name {
    display: block;
    margin: 0 0 4px;
    padding: 0;
    border-radius: 0;
    background: none;
}

.right .bubble > .name { color: ${options.rightText}; }`)
  }

  if (options.systemCompact) {
    parts.push(`/* ===== Compact narration ===== */
.system {
    width: fit-content;
    font-size: ${Math.max(12, options.fontSize - 4)}px;
    font-weight: 500;
    letter-spacing: 0;
    padding: 6px 14px;
    margin: ${Math.round(options.gap * 1.25)}px auto;
}

@media (max-width: 600px) {
    .system {
        font-size: ${Math.max(12, options.fontSize - 5)}px;
        padding: 5px 12px;
        margin: ${options.gap}px auto;
    }
}

@media (max-width: 360px) {
    .system { padding: 5px 10px; }
}`)
  }

  if (!options.metaDivider) {
    parts.push(`/* ===== Remarks without a divider ===== */
.left .meta,
.right .meta {
    border-top: 0;
    margin-top: 4px;
    padding-top: 0;
}`)
  }

  return parts.join('\n\n')
}

/** Pattern layers only, without size; shared by the plain and the gradient background */
const patternLayer = (
  pattern: TemplateBuilderPattern,
  patternColor: string,
  shapes: string
): { image: string; size: string } | null => {
  switch (pattern) {
  case 'dots':
    return { image: `radial-gradient(circle at 1px 1px, ${patternColor} 1px, transparent 0)`, size: '24px 24px' }
  case 'grid':
    return {
      image: `linear-gradient(${patternColor} 1px, transparent 1px), linear-gradient(90deg, ${patternColor} 1px, transparent 1px)`,
      size: '28px 28px, 28px 28px'
    }
  case 'lines':
    return { image: `linear-gradient(${patternColor} 1px, transparent 1px)`, size: '100% 32px' }
  case 'diagonal':
    return { image: diagonalImage(patternColor), size: 'auto' }
  case 'checks':
    return { image: checksImage(patternColor), size: '36px 36px' }
  case 'doodles':
    return { image: doodlesImage(patternColor), size: '140px 140px' }
  case 'custom':
    return shapes ? { image: customImage(patternColor, shapes), size: `${PATTERN_TILE}px ${PATTERN_TILE}px` } : null
  default:
    return null
  }
}

/**
 * The gradient is fixed to the screen like the picture, so a long chat does not
 * stretch it into one barely changing colour. A pattern, if any, lies on top of it.
 */
const gradientBackgroundCss = (
  gradient: string,
  pattern: TemplateBuilderPattern,
  patternColor: string,
  shapes: string
): string => {
  const layer = patternLayer(pattern, patternColor, shapes)
  const images = layer ? `${layer.image}, ${gradient}` : gradient
  const sizes = layer ? `${layer.size}, 100% 100%` : '100% 100%'
  const attachments = layer ? `${layer.size.split(',').map(() => 'scroll').join(', ')}, fixed` : 'fixed'

  return `background-image: ${images};
    background-size: ${sizes};
    background-repeat: repeat;
    background-attachment: ${attachments};`
}

const patternCss = (pattern: TemplateBuilderPattern, patternColor: string, shapes: string): string => {
  switch (pattern) {
  case 'dots':
    return `background-image: radial-gradient(circle at 1px 1px, ${patternColor} 1px, transparent 0);
    background-size: 24px 24px;`
  case 'grid':
    return `background-image:
        linear-gradient(${patternColor} 1px, transparent 1px),
        linear-gradient(90deg, ${patternColor} 1px, transparent 1px);
    background-size: 28px 28px;`
  case 'lines':
    return `background-image: linear-gradient(${patternColor} 1px, transparent 1px);
    background-size: 100% 32px;`
  case 'diagonal':
    return `background-image: ${diagonalImage(patternColor)};`
  case 'checks':
    return `background-image: ${checksImage(patternColor)};
    background-size: 36px 36px;`
  case 'doodles':
    return `background-image: ${doodlesImage(patternColor)};
    background-size: 140px 140px;`
  case 'custom':
    return shapes
      ? `background-image: ${customImage(patternColor, shapes)};
    background-size: ${PATTERN_TILE}px ${PATTERN_TILE}px;`
      : ''
  default:
    return ''
  }
}

/** Relative luminance check, so the theme-color/color-scheme meta match the page */
const isDarkColor = (hex: string): boolean => {
  let value = hex.replace('#', '')
  if (value.length === 3 || value.length === 4) {
    value = value.split('').map(c => c + c).join('')
  }
  const [r, g, b] = [0, 2, 4].map(i => parseInt(value.slice(i, i + 2), 16) / 255) as [number, number, number]
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.5
}

/**
 * Builds a full HTML template from the config.
 * The result has the same structure as the templates on the backend:
 * `{{ title }}` and `{{ json_data }}` placeholders are filled in on export.
 */
export const buildTemplateHtml = (config: TemplateBuilderConfig): string => {
  const fallback = lightPreset
  const { page, chat, bubble, name, system, meta, avatar, reactions } = config

  const pageBg = color(page.background, fallback.page.background)
  const pageText = color(page.text, fallback.page.text)
  const patternColor = color(page.patternColor, fallback.page.patternColor)
  const shapes = sanitizeTemplatePatternSvg(page.patternSvg)
  const backgroundImage = image(page.backgroundImage)
  const imageSize: TemplateBuilderImageSize = TEMPLATE_BUILDER_IMAGE_SIZES.includes(page.backgroundImageSize)
    ? page.backgroundImageSize
    : 'cover'
  const overlay = num(page.backgroundOverlay, 0, 90, 0) / 100
  const pageBackgroundCss = page.backgroundMode === 'image' && backgroundImage
    ? backgroundImageCss(backgroundImage, imageSize, alpha(pageBg, overlay))
    : page.backgroundMode === 'gradient'
      ? gradientBackgroundCss(gradientCss(page.gradient, pageBg), page.pattern, patternColor, shapes)
      : patternCss(page.pattern, patternColor, shapes)
  const fontFamily = font(page.fontFamily)
  const fontStack = TEMPLATE_BUILDER_FONTS[fontFamily]
  const fontWeight = [400, 500, 600, 700].includes(page.fontWeight) ? page.fontWeight : 500
  const fontQuery = `${fontFamily.replace(/ /g, '+')}:ital,wght@0,400;0,500;0,600;0,700;1,400`

  const maxWidth = num(chat.maxWidth, 420, 960, 680)
  const gap = num(chat.messageGap, 8, 48, 24)

  const fontSize = num(bubble.fontSize, 13, 28, 19)
  const lineHeight = num(bubble.lineHeight, 1.2, 2.2, 1.6)
  const radius = num(bubble.radius, 0, 32, 20)
  const tail = num(bubble.tailRadius, 0, 32, 4)
  const tailShape = bubble.tail === 'tail'
  // With a drawn tail the corner under it is square, so the two join up
  const tailCorner = tailShape ? 0 : tail
  const padding = BUBBLE_PADDINGS[TEMPLATE_BUILDER_BUBBLE_PADDINGS.includes(bubble.padding) ? bubble.padding : 'normal']
  const leftBg = color(bubble.left.background, fallback.bubble.left.background)
  const leftText = color(bubble.left.text, fallback.bubble.left.text)
  const leftBorder = color(bubble.left.border, fallback.bubble.left.border)
  const rightBg = color(bubble.right.background, fallback.bubble.right.background)
  const rightText = color(bubble.right.text, fallback.bubble.right.text)
  const rightBorder = color(bubble.right.border, fallback.bubble.right.border)
  const leftShadow = bubble.shadow
    ? `box-shadow: 0 10px 25px -5px ${alpha(leftText, 0.06)}, 0 8px 16px -6px ${alpha(leftText, 0.04)};`
    : ''
  const rightShadow = bubble.shadow
    ? `box-shadow: 0 10px 25px -5px ${alpha(rightBg, 0.18)}, 0 8px 16px -6px ${alpha(rightBg, 0.1)};`
    : ''

  const nameSize = num(name.fontSize, 9, 20, 11)
  const nameColors = cleanList(name.colors, fallback.name.colors, 9).map(c => color(c, '#475569'))

  const systemBg = color(system.background, fallback.system.background)
  const systemText = color(system.text, fallback.system.text)
  const systemBorder = color(system.border, fallback.system.border)
  const systemRadius = num(system.radius, 0, 32, 12)

  const metaLeft = color(meta.leftText, fallback.meta.leftText)
  const metaRight = color(meta.rightText, fallback.meta.rightText)
  const metaBorder = meta.dashed ? 'dashed' : 'solid'

  const avatarSize = num(avatar.size, 28, 64, 40)
  const avatarBg = color(avatar.background, fallback.avatar.background)
  const avatarBorder = color(avatar.border, fallback.avatar.border)
  const avatarRadius = avatar.rounded ? '50%' : '12px'
  const avatarEmojis = cleanList(avatar.fallbackEmojis, fallback.avatar.fallbackEmojis, 8)

  const reactionChance = reactions.enabled ? num(reactions.chance, 0, 100, 5) / 100 : 0
  const reactionBg = color(reactions.background, fallback.reactions.background)
  const reactionBorder = color(reactions.border, fallback.reactions.border)
  const reactionEmojis = cleanList(reactions.emojis, fallback.reactions.emojis, 8)

  const nameInside = name.position === 'inside'

  const extraCss = optionsCss({
    tail: tailShape,
    tailRadius: tail,
    leftBg,
    rightBg,
    nameInside,
    rightText,
    systemCompact: system.style === 'compact',
    fontSize,
    gap,
    metaDivider: Boolean(meta.divider)
  })

  const dark = isDarkColor(pageBg)

  return `<!DOCTYPE html>
<html lang="uk">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" />
<meta name="format-detection" content="telephone=no" />
<meta name="color-scheme" content="${dark ? 'dark' : 'light'}" />
<meta name="theme-color" content="${pageBg}" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<title>{{ title }}</title>
<style>
@import url('https://fonts.googleapis.com/css2?family=${fontQuery}&display=swap');

*, *::before, *::after {
    box-sizing: border-box;
}

body {
    margin: 0;
    padding: 0;
    font-family: '${fontFamily}', ${fontStack};
    font-weight: ${fontWeight};
    background-color: ${pageBg};
    ${pageBackgroundCss}
    color: ${pageText};
    -webkit-font-smoothing: antialiased;
}

.chat {
    max-width: ${maxWidth}px;
    margin: 40px auto;
    padding: 24px;
    width: 100%;
}

.msg {
    display: flex;
    margin: ${gap}px 0;
    align-items: flex-end;
    break-inside: avoid;
    page-break-inside: avoid;
}

.left { justify-content: flex-start; }
.right { justify-content: flex-end; }

.msg-col {
    display: flex;
    flex-direction: column;
    max-width: 75%;
}

.left .msg-col { align-items: flex-start; }
.right .msg-col { align-items: flex-end; }

.avatar {
    width: ${avatarSize}px;
    height: ${avatarSize}px;
    border: 1px solid ${avatarBorder};
    border-radius: ${avatarRadius};
    background: ${avatarBg};
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: ${Math.round(avatarSize * 0.46)}px;
    margin: 0 12px;
    flex-shrink: 0;
    overflow: hidden;
}

.avatar img {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.bubble {
    position: relative;
    padding: ${padding[0]};
    font-size: ${fontSize}px;
    line-height: ${lineHeight};
    word-wrap: break-word;
    width: fit-content;
    break-inside: avoid;
    page-break-inside: avoid;
}

.left .bubble {
    background: ${leftBg};
    color: ${leftText};
    border: 1px solid ${leftBorder};
    border-radius: ${radius}px ${radius}px ${radius}px ${tailCorner}px;
    ${leftShadow}
}

.right .bubble {
    background: ${rightBg};
    color: ${rightText};
    border: 1px solid ${rightBorder};
    border-radius: ${radius}px ${radius}px ${tailCorner}px ${radius}px;
    ${rightShadow}
}

/* The name keeps its own background, so it stays readable
   even if an e-reader replaces the page colour */
.name {
    font-size: ${nameSize}px;
    font-weight: 700;
    line-height: 1.4;
    margin-bottom: 5px;
    padding: 1px 6px;
    border-radius: 6px;
    background: ${pageBg};
    ${name.uppercase ? 'text-transform: uppercase;\n    letter-spacing: 1px;' : 'letter-spacing: 0.4px;'}
}

.system {
    text-align: center;
    font-size: ${Math.max(13, fontSize - 1)}px;
    font-weight: ${fontWeight};
    ${system.italic ? 'font-style: italic;' : ''}
    line-height: 1.5;
    color: ${systemText};
    margin: ${gap * 2}px auto;
    padding: 10px 24px;
    border-radius: ${systemRadius}px;
    background: ${systemBg};
    border: 1px solid ${systemBorder};
    max-width: 85%;
    letter-spacing: 0.3px;
    break-inside: avoid;
    page-break-inside: avoid;
}

.meta {
    font-size: ${Math.max(11, fontSize - 6)}px;
    margin-top: 10px;
    padding-top: 8px;
    font-weight: 400;
    font-style: italic;
}

.left .meta {
    border-top: 1px ${metaBorder} ${alpha(metaLeft, 0.35)};
    color: ${metaLeft};
}

.right .meta {
    border-top: 1px ${metaBorder} ${alpha(metaRight, 0.35)};
    color: ${metaRight};
}

.reactions {
    position: absolute;
    bottom: -16px;
    background: ${reactionBg};
    border-radius: 30px;
    padding: 4px 10px;
    font-size: 12px;
    display: flex;
    gap: 4px;
    align-items: center;
    z-index: 10;
    white-space: nowrap;
    border: 1px solid ${reactionBorder};
}

.left .reactions { right: 14px; }
.right .reactions { left: 14px; }

.reaction-count {
    font-weight: 700;
    color: ${metaLeft};
    font-size: 11px;
}

/* ===== Mobile & tablet ===== */
html {
    -webkit-text-size-adjust: 100%;
    text-size-adjust: 100%;
}

body {
    overflow-x: hidden;
    -webkit-tap-highlight-color: transparent;
    padding-left: env(safe-area-inset-left);
    padding-right: env(safe-area-inset-right);
    padding-bottom: env(safe-area-inset-bottom);
}

.msg-col {
    min-width: 0;
}

.bubble,
.system,
.meta,
.name {
    overflow-wrap: anywhere;
    word-break: break-word;
}

.bubble {
    -webkit-hyphens: auto;
    hyphens: auto;
}

.avatar img {
    display: block;
}

/* Phones */
@media (max-width: 600px) {
    .chat {
        margin: 0 auto;
        padding: 12px 10px 28px;
    }

    .msg {
        margin: ${Math.max(8, gap - 2)}px 0;
    }

    .msg-col {
        max-width: 84%;
    }

    .avatar {
        width: ${Math.max(28, avatarSize - 2)}px;
        height: ${Math.max(28, avatarSize - 2)}px;
        margin: 0 8px;
    }

    .left .avatar { margin-left: 0; }
    .right .avatar { margin-right: 0; }

    .bubble {
        font-size: ${Math.max(13, fontSize - 2)}px;
        padding: ${padding[1]};
    }

    .system {
        font-size: ${Math.max(13, fontSize - 3)}px;
        margin: ${Math.round(gap * 1.25)}px auto;
        padding: 10px 16px;
        max-width: 94%;
    }

    .meta {
        margin-top: 8px;
        padding-top: 6px;
    }
}

/* Small phones (iPhone SE, compact Android) */
@media (max-width: 360px) {
    .chat {
        padding-left: 8px;
        padding-right: 8px;
    }

    .msg-col {
        max-width: 86%;
    }

    .avatar {
        width: 32px;
        height: 32px;
        font-size: 16px;
        margin: 0 6px;
    }

    .bubble {
        font-size: ${Math.max(13, fontSize - 3)}px;
        padding: ${padding[2]};
    }

    .system {
        font-size: ${Math.max(13, fontSize - 4)}px;
        padding: 9px 14px;
        max-width: 100%;
    }
}

/* ===== Long texts: may continue on the next page ===== */
.msg.long,
.system.long,
.msg.long .bubble {
    break-inside: auto;
    page-break-inside: auto;
}

.system.long {
    -webkit-box-decoration-break: clone;
    box-decoration-break: clone;
}

/* Flex boxes split badly between pages, so long messages use blocks */
.msg.long {
    display: block;
    position: relative;
    padding: 0 ${avatarSize + 24}px;
}

.msg.long .msg-col {
    display: block;
    max-width: 100%;
}

.msg.long .name {
    display: table;
    break-after: avoid;
    page-break-after: avoid;
}

.msg.long.right .name { margin-left: auto; }

.msg.long .bubble {
    width: auto;
    transform: none;
    -webkit-box-decoration-break: clone;
    box-decoration-break: clone;
}

.msg.long .avatar {
    position: absolute;
    bottom: 0;
    margin: 0;
}

.msg.long.left .avatar { left: 12px; }
.msg.long.right .avatar { right: 12px; }

@media (max-width: 600px) {
    .msg.long { padding: 0; }
    .msg.long.left { padding-left: ${avatarSize + 6}px; }
    .msg.long.right { padding-right: ${avatarSize + 6}px; }
    .msg.long.left .avatar { left: 0; }
    .msg.long.right .avatar { right: 0; }
}

@media (max-width: 360px) {
    .msg.long.left { padding-left: 38px; }
    .msg.long.right { padding-right: 38px; }
}

/* ===== PDF: large type, readable on a phone screen ===== */
@media print {
    /* a fixed background would be printed only once */
    body { background-attachment: scroll; }

    .chat {
        zoom: 1.42;
        width: auto;
        max-width: none;
        margin: 0;
        padding: 17px 21px;
        -webkit-box-decoration-break: clone;
        box-decoration-break: clone;
    }

    .msg-col { max-width: 82%; }
    .system { max-width: 96%; }
}

/* ===== Room for the reaction pill that hangs below a bubble ===== */
.msg.has-reactions { margin-bottom: ${Math.max(gap, 26)}px; }

/* ===== Consecutive replies of one character: one name, one avatar ===== */
.msg.group-next { margin-bottom: 10px; }
.msg.group-prev { margin-top: 10px; }
.msg.group-next.has-reactions { margin-bottom: 26px; }

.msg.group-prev .avatar {
    visibility: hidden;
    height: 0;
}
${extraCss}
</style>
</head>

<body>

<div class="chat" id="chat"></div>

<script type="application/json" id="dialogBookData-json-structure-bm">
{{ json_data }}
</script>

<script>
const data = JSON.parse(document.getElementById("dialogBookData-json-structure-bm").textContent);
const chat = document.getElementById("chat");
const LONG_TEXT = 450;
const REACTION_CHANCE = ${reactionChance};
const NAME_COLORS = ${jsLiteral(nameColors)};
const AVATAR_ICONS = ${jsLiteral(avatarEmojis)};
const REACTION_EMOJIS = ${jsLiteral(reactionEmojis)};
const NAME_INSIDE = ${nameInside};

const charMap = new Map(data.characters.map(c => [c.id, c]));

function getColor(id) {
    return NAME_COLORS[Math.abs(id) % NAME_COLORS.length];
}

function getFallbackEmoji(id) {
    return AVATAR_ICONS[Math.abs(id) % AVATAR_ICONS.length];
}

function getRandomReactions() {
    if (Math.random() >= REACTION_CHANCE) return null;

    const count = Math.random() > 0.8 ? 2 : 1;
    const selected = [];

    for (let i = 0; i < count; i++) {
        const r = REACTION_EMOJIS[Math.floor(Math.random() * REACTION_EMOJIS.length)];
        if (!selected.includes(r)) selected.push(r);
    }

    if (selected.length === 0) return null;

    const div = document.createElement("div");
    div.className = "reactions";
    selected.forEach(e => {
        const span = document.createElement("span");
        span.textContent = e + " ";
        const count = document.createElement("span");
        count.className = "reaction-count";
        count.textContent = String(Math.floor(Math.random() * 5) + 1);
        span.appendChild(count);
        div.appendChild(span);
    });

    return div;
}

function createMessage({ text, name, isRight, color, metaText, authorId, avatarUrl }) {
    const div = document.createElement("div");
    div.className = "msg " + (isRight ? "right" : "left");
    if (text.length > LONG_TEXT) div.classList.add("long");

    const av = document.createElement("div");
    av.className = "avatar";

    if (avatarUrl) {
        const img = document.createElement("img");
        img.src = avatarUrl;
        img.alt = name;
        img.onerror = function() {
            av.textContent = getFallbackEmoji(authorId);
        };
        av.appendChild(img);
    } else {
        av.textContent = getFallbackEmoji(authorId);
    }

    const col = document.createElement("div");
    col.className = "msg-col";

    const bubble = document.createElement("div");
    bubble.className = "bubble";

    const textDiv = document.createElement("div");
    textDiv.textContent = text;
    bubble.appendChild(textDiv);

    if (metaText) {
        const meta = document.createElement("div");
        meta.className = "meta";
        meta.textContent = metaText;
        bubble.appendChild(meta);
    }

    const reactions = getRandomReactions();
    if (reactions) {
        bubble.appendChild(reactions);
        div.classList.add("has-reactions");
    }

    const nameDiv = document.createElement("div");
    nameDiv.className = "name";
    nameDiv.textContent = name;
    // Inside a right bubble the name takes the bubble's text colour
    if (!(NAME_INSIDE && isRight)) nameDiv.style.color = color;

    if (NAME_INSIDE) {
        bubble.insertBefore(nameDiv, textDiv);
    } else {
        col.appendChild(nameDiv);
    }
    col.appendChild(bubble);

    if (isRight) {
        div.appendChild(col);
        div.appendChild(av);
    } else {
        div.appendChild(av);
        div.appendChild(col);
    }

    return div;
}

function render(line) {
    if (!line.is_dialogue) {
        const sys = document.createElement("div");
        sys.className = "system";
        sys.textContent = line.content;
        if (line.content.length > LONG_TEXT) sys.classList.add("long");
        return [sys];
    }

    let aId = line.author_id;
    let name = "Unknown";
    let avatarUrl = null;

    if (aId !== null) {
        const char = charMap.get(aId);
        name = char?.name || "Unknown";
        avatarUrl = char?.avatar || null;
    } else {
        aId = 999;
    }

    const color = getColor(aId);
    const isRight = (aId % 2 !== 0);

    const messages = [];
    const partsToShow = (line.parts && line.parts.length > 0) ? line.parts : [line.content];

    let targetIndex = line.author_index !== null && line.author_index !== undefined ? line.author_index - 1 : partsToShow.length - 1;
    if (targetIndex < 0) targetIndex = 0;

    partsToShow.forEach((part, index) => {
        const text = part.trim();
        if (!text) return;

        let metaText = null;
        const authorText = line.author_text || line.author_part;
        if (authorText && index === targetIndex) {
            metaText = authorText.trim();
        }

        messages.push(
            createMessage({
                text,
                name,
                isRight,
                color,
                metaText,
                authorId: aId,
                avatarUrl
            })
        );
    });

    return messages;
}

data.lines.forEach(line => {
    render(line).forEach(el => {
        if (line.is_dialogue) el.authorId = line.author_id;
        chat.appendChild(el);
    });
});

// Consecutive replies of the same character share one name and one avatar.
// Unknown authors are not grouped: they may be different people.
Array.from(chat.children).forEach((el, index, all) => {
    const prev = all[index - 1];
    if (!prev || el.authorId === undefined || el.authorId === null || el.authorId !== prev.authorId) return;

    prev.classList.add("group-next");
    if (prev.querySelector(".reactions")) prev.classList.add("has-reactions");
    el.classList.add("group-prev");
    el.querySelector(".name").remove();
});
</script>

</body>
</html>`
}
