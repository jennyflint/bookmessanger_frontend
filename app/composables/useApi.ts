import type { ApiComposable, ApiOptions, SafeBody } from '@/types/api'
import { useUserStore } from '@/stores/user'

/**
 * Set during SSR when a request was refused for lack of a valid access token.
 * The token is never refreshed on the server (the rotated refresh cookie would not
 * reach the browser), so the client refreshes it after hydration and loads the data
 * again (see plugins/auth.client.ts).
 */
export const SSR_UNAUTHORIZED_STATE = 'auth:ssr-unauthorized'

/**
 * Example request for ssr
 * const { data, pending, error } = await useAsyncData('users-list', () =>
 *   api.get('/users')
 * )
 */

export const useApi = (): ApiComposable => {
  const config = useRuntimeConfig()
  const userStore = useUserStore()
  const auth = useAuth()
  const ssrUnauthorized = useState<boolean>(SSR_UNAUTHORIZED_STATE, () => false)

  const apiBase = import.meta.server ? config.apiBase : config.public.apiBase
  const apiVersion = config.public.defaultApiVersion
  const baseURL = `${apiBase}/${apiVersion}`

  const withAuthHeader = (headers: ApiOptions['headers'], token: string | null): Headers => {
    const result = new Headers(headers as HeadersInit | undefined)
    if (token) result.set('Authorization', `Bearer ${token}`)
    return result
  }

  /**
   * Sends a request with the current access token. On a 401 the token is refreshed
   * (one refresh for all parallel requests and tabs) and the request is repeated once.
   * Other errors (429, 413, 422...) are thrown as they are and never repeated.
   */
  const withAuth = async <T>(send: (token: string | null) => Promise<T>): Promise<T> => {
    let token = userStore.accessToken

    if (import.meta.server) {
      if (!token && userStore.isAuthenticated) {
        ssrUnauthorized.value = true
        throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
      }
      try {
        return await send(token)
      } catch (error: unknown) {
        if (getApiErrorStatus(error) === 401) ssrUnauthorized.value = true
        throw error
      }
    }

    // The access cookie has expired but the session has not: refresh before the request
    if (!token && userStore.isAuthenticated) {
      token = await auth.refreshAccessToken(null)
    }

    try {
      return await send(token)
    } catch (error: unknown) {
      if (getApiErrorStatus(error) !== 401) {
        console.error('[API ERROR]', error)
        throw error
      }
    }

    const freshToken = await auth.refreshAccessToken(token)
    return send(freshToken)
  }

  const request = <T>(url: string, options: ApiOptions = {}): Promise<T> =>
    withAuth((token) =>
      $fetch<T>(url, {
        baseURL,
        ...options,
        method: (options.method || 'GET') as 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH',
        headers: withAuthHeader(options.headers, token)
      })
    )

  return {
    get: <T>(url: string, params?: Record<string, unknown>): Promise<T> =>
      request<T>(url, {
        method: 'GET',
        ...(params ? { params } : {})
      }),

    post: <T>(url: string, body?: SafeBody): Promise<T> =>
      request<T>(url, {
        method: 'POST',
        body
      }),

    put: <T>(url: string, body?: SafeBody): Promise<T> =>
      request<T>(url, {
        method: 'PUT',
        body
      }),

    delete: <T>(url: string): Promise<T> => request<T>(url, { method: 'DELETE' }),
    download: async (url: string): Promise<void> => {
      try {
        const response = await withAuth((token) =>
          $fetch.raw(url, {
            baseURL,
            method: 'GET',
            responseType: 'blob',
            headers: withAuthHeader(undefined, token)
          })
        )

        let fileName = 'unknown';
        const disposition = response.headers.get('content-disposition');

        if (disposition && disposition.includes('filename=')) {
          const matches = disposition.match(/filename="?([^"]+)"?/);
          if (matches && matches[1]) {
            fileName = matches[1];
          }
        }

        if (!/\.[a-z0-9]+$/i.test(fileName)) {
          const contentType = response.headers.get('content-type') || '';
          const extensions: Record<string, string> = {
            'application/pdf': 'pdf',
            'application/epub+zip': 'epub',
            'text/html': 'html',
          };
          const ext = Object.entries(extensions).find(([type]) => contentType.includes(type))?.[1];
          if (ext) fileName = `${fileName}.${ext}`;
        }

        const fileData = response._data as Blob;
        const urlObj = window.URL.createObjectURL(fileData);

        const link = document.createElement('a');
        link.href = urlObj;
        link.setAttribute('download', fileName);

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(urlObj);

      } catch (error) {
        console.error('[API DOWNLOAD ERROR]', error);
        throw error;
      }
    }
  }
}
