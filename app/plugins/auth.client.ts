import { SSR_UNAUTHORIZED_STATE } from '@/composables/useApi'
import { useUserStore } from '@/stores/user'

/**
 * The server renders with whatever access token the request carried and never
 * refreshes it. When SSR got a 401, the token is refreshed here, after hydration,
 * and every useAsyncData is run again with the new token.
 */
export default defineNuxtPlugin((nuxtApp) => {
  const ssrUnauthorized = useState<boolean>(SSR_UNAUTHORIZED_STATE, () => false)
  const auth = useAuth()
  const userStore = useUserStore()

  nuxtApp.hook('app:mounted', async () => {
    if (!ssrUnauthorized.value) return
    ssrUnauthorized.value = false

    try {
      await auth.refreshAccessToken(userStore.accessToken)
      await refreshNuxtData()
    } catch (error: unknown) {
      // A dead session has already been sent to the login page
      if (!(error instanceof SessionExpiredError)) console.error('[AUTH] Refresh after SSR failed', error)
    }
  })
})
