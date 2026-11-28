export interface OauthService {
  loginFromProvider: (provider: string) => Promise<void>
}

/** Codes the backend puts into `?error=` of the OAuth `fallback_url` */
export const OAUTH_ERROR_CODES = [
  'OAUTH_FAILED',
  'USER_INFO_NOT_FOUND',
  'EMAIL_NOT_VERIFIED',
  'EMAIL_AUTH_REQUIRED',
  'USER_INACTIVE'
] as const

export type OauthErrorCode = (typeof OAUTH_ERROR_CODES)[number]
