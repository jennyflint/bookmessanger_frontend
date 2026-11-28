import type { OauthService } from '~/types/oauth'
import { withQuery } from 'ufo'

export const useOauthService = (): OauthService => {
  const config = useRuntimeConfig()
  const apiBase = config.public.apiBase
  const apiVersion = config.public.defaultApiVersion
  const baseURL = `${apiBase}/${apiVersion}`
  const localePath = useLocalePath()

  /**
   * The backend accepts only absolute URLs on the frontend origin
   * (CORS_ORIGIN_URLS / APP_URL / OAUTH_REDIRECT_ORIGINS); anything else is a 400.
   * Built on click: the language can be switched on the login page.
   */
  const loginViaGoogle = async (): Promise<void> => {
    const origin = window.location.origin
    const redirect_url = new URL(localePath('/dashboard'), origin).href
    // The login page shows the `?error=<code>` the backend adds on failure
    const fallback_url = new URL(localePath('/auth/login'), origin).href
    const url = withQuery(`${baseURL}/auth/login-via-google`, {
      redirect_url,
      fallback_url
    })
    await navigateTo(url, { external: true })
  }

  const loginFromProvider = async (provider: string): Promise<void> => {
    if (provider === 'google') {
      await loginViaGoogle();
    }
  }

  return {
    loginFromProvider
  }
}
