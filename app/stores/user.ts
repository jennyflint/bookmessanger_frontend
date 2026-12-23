import type { User } from "~/types/user"

/**
 * Session state that the frontend can see.
 *
 * The refresh token lives only in the HttpOnly `refresh_token` cookie: JS cannot
 * read it and never sends it itself, the browser attaches it to
 * `POST /auth/refresh/token` and `POST /auth/logout` (see `useAuth`).
 * `access_token` (short-lived) and `user_data` stay readable cookies.
 */
export const useUserStore = defineStore('user', () => {
  const config = useRuntimeConfig()
  const appHost = config.public.appHost
  // The same attributes the backend sets: a token written here after a refresh must stay Secure
  const cookieOptions = {
    domain: appHost,
    secure: true,
    sameSite: 'lax' as const,
    default: (): null => null
  }

  const accessToken = useCookie<string | null>('access_token', cookieOptions)
  const user = useCookie<User | null>('user_data', cookieOptions)
  // The access token expires long before the session does, and the refresh cookie is
  // invisible to JS: `user_data` is what tells that there is a session to refresh
  const isAuthenticated = computed(() => !!accessToken.value || !!user.value)

  /** Forgets the session locally. The backend session is ended by `useAuth().logout()` */
  const clearSession = (): void => {
    accessToken.value = null
    user.value = null
    // Uploaded avatars belong to the user who is logging out
    useUserAvatarsStore().reset()
  }

  return {
    accessToken,
    user,
    isAuthenticated,
    clearSession
  }
})
