import type { RequestParams } from '~/types/api'

/** Backend bounds for `limit` on list endpoints; outside them the request is a 422 */
export const LIST_LIMIT_MIN = 1
export const LIST_LIMIT_MAX = 100

export const clampListLimit = (limit: number): number =>
  Math.min(LIST_LIMIT_MAX, Math.max(LIST_LIMIT_MIN, Math.trunc(Number.isFinite(limit) ? limit : LIST_LIMIT_MIN)))

/** `limit` in 1..100 and `offset` >= 0, so a bad page number never turns into a 422 */
export const normalizeListParams = <T extends RequestParams<string>>(params?: T): T | undefined => {
  if (!params) return params
  const normalized = { ...params }
  if (normalized.limit !== undefined) normalized.limit = clampListLimit(normalized.limit)
  if (normalized.offset !== undefined) {
    normalized.offset = Math.max(0, Math.trunc(Number.isFinite(normalized.offset) ? normalized.offset : 0))
  }
  return normalized
}
