import type { RefreshResponse } from '@/types/api'
import { useUserStore } from '@/stores/user'
import { disconnectNotificationSocket } from '@/composables/useNotificationSocket'

/** Thrown when the session cannot be refreshed: the user is sent to the login page */
export class SessionExpiredError extends Error {
  constructor() {
    super('Session expired')
    this.name = 'SessionExpiredError'
  }
}

/** Typed as plain strings: these are backend routes, not Nitro ones */
const REFRESH_PATH = '/auth/refresh/token' as string
const LOGOUT_PATH = '/auth/logout' as string

/** Same name in every tab, so only one tab refreshes the token at a time */
const REFRESH_LOCK_NAME = 'auth-refresh'

/** The refresh running in this tab; every request that got a 401 waits for it */
let refreshInFlight: Promise<string> | null = null

const readCookie = (name: string): string | null => {
  const prefix = `${name}=`
  const raw = document.cookie.split('; ').find(part => part.startsWith(prefix))
  if (!raw) return null
  try {
    return decodeURIComponent(raw.slice(prefix.length)) || null
  } catch {
    return null
  }
}

/**
 * Runs `task` while holding the cross-tab lock. The refresh token is rotated on every
 * refresh, and sending an already used one makes the backend close all sessions
 * of the user, so two tabs must never refresh at the same time.
 */
const withRefreshLock = <T>(task: () => Promise<T>): Promise<T> => {
  if (typeof navigator !== 'undefined' && 'locks' in navigator) {
    return navigator.locks.request(REFRESH_LOCK_NAME, task)
  }
  // Very old browsers: still one refresh per tab thanks to `refreshInFlight`
  return task()
}

export const useAuth = (): {
  refreshAccessToken: (staleToken: string | null) => Promise<string>
  logout: () => Promise<void>
  endSession: () => Promise<void>
} => {
  const config = useRuntimeConfig()
  const userStore = useUserStore()
  const localePath = useLocalePath()
  const nuxtApp = useNuxtApp()

  const apiBase = import.meta.server ? config.apiBase : config.public.apiBase
  const baseURL = `${apiBase}/${config.public.defaultApiVersion}`

  /** Forgets everything about the user in this tab and opens the login page */
  const endSession = async (): Promise<void> => {
    disconnectNotificationSocket()
    userStore.clearSession()
    clearUserStorage()
    nuxtApp.runWithContext(() => clearNuxtData())

    if (!import.meta.client) return
    // Let the cookie watchers write the cleared values first
    await nextTick()
    // A full page load drops every store and cached request of the previous user
    window.location.assign(localePath('/auth/login'))
  }

  /**
   * Returns a fresh access token. `staleToken` is the token the failed request used:
   * when this tab or another one has already replaced it, the new token is returned
   * without a second refresh. Only one refresh runs at a time, across all tabs.
   * A 401/403 from the refresh itself is final: it is never retried, the session ends.
   */
  const refreshAccessToken = (staleToken: string | null): Promise<string> => {
    if (import.meta.server) {
      // Never refreshed during SSR: the rotated cookie would not reach the browser
      return Promise.reject(new SessionExpiredError())
    }

    const current = userStore.accessToken
    if (current && current !== staleToken) return Promise.resolve(current)

    refreshInFlight ??= withRefreshLock(async () => {
      // Another tab may have refreshed while this one was waiting for the lock
      const fromOtherTab = readCookie('access_token')
      if (fromOtherTab && fromOtherTab !== staleToken) {
        userStore.accessToken = fromOtherTab
        return fromOtherTab
      }

      // The browser attaches the HttpOnly refresh cookie; the backend rotates it
      const response = await $fetch<RefreshResponse>(REFRESH_PATH, {
        baseURL,
        method: 'POST',
        credentials: 'include'
      })
      userStore.accessToken = response.access_token
      return response.access_token
    })
      .catch(async (error: unknown) => {
        const status = getApiErrorStatus(error)
        // 401: no or invalid refresh token (the backend has cleared the cookies)
        // 403: the request came from an origin the backend does not trust
        if (status === 401 || status === 403) {
          await endSession()
          throw new SessionExpiredError()
        }
        // Network problems and 5xx: the session may still be fine
        throw error
      })
      .finally(() => {
        refreshInFlight = null
      })

    return refreshInFlight
  }

  /** "Log out": revokes the refresh token on the backend, then clears this tab */
  const logout = async (): Promise<void> => {
    try {
      // Under the same lock, so a refresh running in parallel cannot bring the session back
      await withRefreshLock(() =>
        $fetch<unknown>(LOGOUT_PATH, { baseURL, method: 'POST', credentials: 'include' })
      )
    } catch (error: unknown) {
      // The local session is cleared anyway
      console.warn('[AUTH] Logout request failed', error)
    }
    await endSession()
  }

  return {
    refreshAccessToken,
    logout,
    endSession
  }
}
