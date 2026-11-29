export type TemplateBuilderPattern = 'none' | 'dots' | 'grid' | 'lines' | 'diagonal' | 'checks' | 'doodles' | 'custom'

/** Inner space of a bubble */
export type TemplateBuilderBubblePadding = 'compact' | 'normal' | 'roomy'

/** `corner`: the corner next to the speaker gets `tailRadius`; `tail`: a drawn messenger tail */
export type TemplateBuilderBubbleTail = 'corner' | 'tail'

/** Character name above the bubble or inside it, as in messengers */
export type TemplateBuilderNamePosition = 'above' | 'inside'

/** Narration: a large card or a small centered note */
export type TemplateBuilderSystemStyle = 'card' | 'compact'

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
    /** Shapes of a wallpaper drawn by the AI generator (an SVG fragment for a 160x160 tile), '' when there is none */
    patternSvg: string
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
    padding: TemplateBuilderBubblePadding
    tail: TemplateBuilderBubbleTail
    left: { background: string; text: string; border: string }
    right: { background: string; text: string; border: string }
  }
  name: {
    fontSize: number
    uppercase: boolean
    position: TemplateBuilderNamePosition
    colors: string[]
  }
  system: {
    background: string
    text: string
    border: string
    italic: boolean
    radius: number
    style: TemplateBuilderSystemStyle
  }
  meta: {
    leftText: string
    rightText: string
    dashed: boolean
    /** Line between the reply and the remark */
    divider: boolean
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

/* ===== Generating a template with an LLM ===== */

/** `GET /template/llm/options`; an empty `providers` list means the feature is off */
export interface TemplateLlmOptions {
  providers: { value: string; label: string }[]
  default_provider: string | null
  daily_limit: number
  used_today: number
  prompt_max_length: number
}

/** `POST /template/llm/generate`; `config` only when refining the open design */
export interface TemplateGenerationPayload {
  prompt: string
  provider?: string
  config?: TemplateBuilderConfig
}

export interface TemplateGenerationStarted {
  request_id: string
}

/** `pending` comes only from the GET fallback, `progress` only from the socket */
export type TemplateGenerationStatus = 'pending' | 'started' | 'progress' | 'completed' | 'failed'

/** State of a generation: the socket event without `type`, or `GET /template/llm/generate/{id}` */
export interface TemplateGenerationState {
  request_id: string
  status: TemplateGenerationStatus
  provider?: string | null
  received_chars?: number
  summary?: string | null
  /** Already normalised by the backend; present on `completed` */
  config?: Record<string, unknown> | null
  /** Human-readable reason; present on `failed` */
  detail?: string | null
}
