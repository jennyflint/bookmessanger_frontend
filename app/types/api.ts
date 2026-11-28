export type SafeBody = Record<string, unknown> | unknown[] | BodyInit | null | undefined
export type ApiMethod =| 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH' 
  | 'get' | 'post' | 'put' | 'delete' | 'patch';

export interface ApiOptions {
  method?: ApiMethod
  params?: Record<string, unknown>
  body?: SafeBody
  headers?: HeadersInit | Record<string, string>
  [key: string]: unknown 
}

export interface ApiComposable {
  get: <T>(url: string, params?: Record<string, unknown>) => Promise<T>
  post: <T>(url: string, body?: SafeBody) => Promise<T>
  put: <T>(url: string, body?: SafeBody) => Promise<T>
  delete: <T>(url: string) => Promise<T>
  download: (url: string) => Promise<void>
}

/** The only sort fields the backend accepts; anything else is silently sorted by `id` */
export type ListSortField = 'id' | 'original_name' | 'created_at' | 'updated_at'
/** Export history (`/book/list/download/{id}`) can also be sorted by these */
export type DownloadListSortField = ListSortField | 'name' | 'status' | 'format'

export interface RequestParams<TSort extends string = ListSortField> {
  /** 1..100, anything else is a 422 */
  limit?: number;
  /** 0 or more */
  offset?: number;
  sort_by?: TSort;
  sort_desc?: boolean;
  filter_name?: string | null;
}

export interface ApiMeta {
  total: number;
  limit: number;
  offset: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: ApiMeta;
}

/**
 * `POST /auth/refresh/token` in cookie mode. The new refresh token arrives
 * only as an HttpOnly cookie, so `refresh_token` is always null here.
 */
export interface RefreshResponse {
  access_token: string
  refresh_token: null
}

/** `POST /auth/ws-ticket`: a one-time ticket for the notification socket */
export interface WsTicketResponse {
  ticket: string
  /** Seconds, 30 */
  expires_in: number
}