/**
 * localStorage keys that hold data of the logged-in user. They are removed on logout,
 * so the next person on the same browser does not get them.
 * Tokens are never stored here: they live in cookies only.
 */
export const TEMPLATE_BUILDER_DRAFT_KEY = 'template-builder-draft'
export const TEMPLATE_GENERATION_REQUEST_KEY = 'template-generation-request'

const USER_STORAGE_KEYS = [TEMPLATE_BUILDER_DRAFT_KEY, TEMPLATE_GENERATION_REQUEST_KEY] as const

export const clearUserStorage = (): void => {
  if (!import.meta.client) return
  for (const key of USER_STORAGE_KEYS) {
    try {
      localStorage.removeItem(key)
    } catch {
      // Storage is unavailable: there is nothing to clean
    }
  }
}
