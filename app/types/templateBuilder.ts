export type TemplateBuilderPattern = 'none' | 'dots' | 'grid' | 'lines'

export type TemplateBuilderImageSize = 'cover' | 'contain' | 'tile'

export type TemplateBuilderBackgroundMode = 'color' | 'gradient' | 'image'

export type TemplateBuilderGradientType = 'linear' | 'radial'

export interface TemplateBuilderGradient {
  type: TemplateBuilderGradientType
  /** Direction of a linear gradient, 0..360 degrees */
  angle: number
  from: string
  /** Middle colour, used only when `useVia` is on */
  via: string
  useVia: boolean
  to: string
}

export type TemplateBuilderPresetId = 'light' | 'dark' | 'warm' | 'cartoon'

/** Everything the constructor lets the user change. Sent to the backend as is, so the template can be edited again later. */
export interface TemplateBuilderConfig {
  page: {
    /** Plain page colour; also the base under a gradient or picture and the background of character names */
    background: string
    backgroundMode: TemplateBuilderBackgroundMode
    gradient: TemplateBuilderGradient
    pattern: TemplateBuilderPattern
    patternColor: string
    /** Data URL of the user's picture, '' when there is none. Embedded in the HTML, so the export needs no hosting */
    backgroundImage: string
    backgroundImageSize: TemplateBuilderImageSize
    /** 0..90 %, page colour laid over the picture, so the text stays readable */
    backgroundOverlay: number
    text: string
    fontFamily: string
    fontWeight: 400 | 500 | 600 | 700
  }
  chat: {
    maxWidth: number
    messageGap: number
  }
  bubble: {
    fontSize: number
    lineHeight: number
    radius: number
    tailRadius: number
    shadow: boolean
    left: { background: string; text: string; border: string }
    right: { background: string; text: string; border: string }
  }
  name: {
    fontSize: number
    uppercase: boolean
    colors: string[]
  }
  system: {
    background: string
    text: string
    border: string
    italic: boolean
    radius: number
  }
  meta: {
    leftText: string
    rightText: string
    dashed: boolean
  }
  avatar: {
    size: number
    background: string
    border: string
    rounded: boolean
    fallbackEmojis: string[]
  }
  reactions: {
    enabled: boolean
    chance: number
    background: string
    border: string
    emojis: string[]
  }
}

/** The backend builds the page from `config` itself, the HTML is never sent */
export interface CustomTemplatePayload {
  name: string
  config: TemplateBuilderConfig
}

export interface CustomTemplateResponse {
  value: string
  label: string
}

/** A saved constructor template, as `GET /template/custom/{id}` returns it */
export interface CustomTemplateDetails {
  id: number
  value: string
  name: string
  config: unknown
  created_at: string
  updated_at: string
}

/** `GET /template/custom/limits`: how many templates the user has and may have */
export interface CustomTemplateLimits {
  used: number
  max: number
}
