import type { WsTicketResponse } from '@/types/api'

const socket = ref<WebSocket | null>(null)
const isConnected = ref(false)
const listeners = new Set<(data: unknown) => void>()
let isIntentionalDisconnect = false
let isConnecting = false
let reconnectTimeout: ReturnType<typeof setTimeout> | null = null
let reconnectAttempt = 0
/** Changes on every disconnect, so a ticket that arrives late does not open a socket */
let generation = 0

const RECONNECT_BASE_MS = 1_000
const RECONNECT_MAX_MS = 30_000

/** 1s, 2s, 4s... up to 30s, with jitter so tabs do not reconnect in lockstep */
const nextReconnectDelay = (): number => {
  const delay = Math.min(RECONNECT_MAX_MS, RECONNECT_BASE_MS * 2 ** reconnectAttempt)
  reconnectAttempt += 1
  return delay / 2 + Math.random() * (delay / 2)
}

/**
 * Closes the socket and drops all listeners. Needs no Nuxt context,
 * so it can be called from logout and session expiry.
 */
export const disconnectNotificationSocket = (): void => {
  isIntentionalDisconnect = true
  generation += 1
  isConnecting = false
  reconnectAttempt = 0
  if (reconnectTimeout) clearTimeout(reconnectTimeout)
  reconnectTimeout = null

  if (socket.value) {
    socket.value.close()
    socket.value = null
  }
  listeners.clear()
  isConnected.value = false
}

/**
 * Notification socket. Every connection, including each reconnect, is opened with
 * a new one-time ticket from `POST /auth/ws-ticket` (valid 30s): the access token
 * never goes into the URL, where it would end up in logs.
 */
export const useNotificationSocket = (): {
  connect: <T = unknown>(onMessageCallback: (data: T) => void) => () => void
  disconnect: () => void
  isConnected: Ref<boolean>
} => {
  const config = useRuntimeConfig()
  const api = useApi()

  const buildSocketUrl = (ticket: string): string => {
    const apiBase = new URL(config.public.apiBase, window.location.origin)
    const protocol = apiBase.protocol === 'https:' ? 'wss:' : 'ws:'
    const url = new URL('/ws/notifications', `${protocol}//${apiBase.host}`)
    url.searchParams.set('ticket', ticket)
    return url.href
  }

  const scheduleReconnect = (): void => {
    if (isIntentionalDisconnect || reconnectTimeout) return
    const delay = nextReconnectDelay()
    console.warn(`WS Disconnected. Retrying in ${Math.round(delay / 1000)}s...`)
    reconnectTimeout = setTimeout(() => {
      reconnectTimeout = null
      establishConnection()
    }, delay)
  }

  const establishConnection = async (): Promise<void> => {
    if (!import.meta.client || socket.value || isConnecting) return

    isIntentionalDisconnect = false
    isConnecting = true
    const current = generation

    let ticket: string
    try {
      // A 401 here is refreshed and repeated by useApi
      ticket = (await api.post<WsTicketResponse>('/auth/ws-ticket')).ticket
    } catch (error: unknown) {
      if (current !== generation) return
      isConnecting = false
      // The session is over and the user is on the way to the login page
      if (error instanceof SessionExpiredError) return
      console.error('WS ticket error:', error)
      scheduleReconnect()
      return
    }

    // Disconnected while the ticket was on its way
    if (current !== generation) return
    isConnecting = false

    const ws = new WebSocket(buildSocketUrl(ticket))
    socket.value = ws

    ws.onopen = (): void => {
      isConnected.value = true
      reconnectAttempt = 0
    }

    ws.onmessage = (event: MessageEvent): void => {
      try {
        const data = JSON.parse(event.data)
        listeners.forEach(callback => callback(data))
      } catch (e) {
        console.error('WS Parse Error:', e)
      }
    }

    ws.onclose = (): void => {
      // A socket replaced or closed on purpose
      if (socket.value !== ws) return
      isConnected.value = false
      socket.value = null
      // The ticket is single-use: the next attempt asks for a new one
      scheduleReconnect()
    }

    ws.onerror = (err: Event): void => {
      console.error('WS Error:', err)
      ws.close()
    }
  }

  const connect = <T = unknown>(onMessageCallback: (data: T) => void): (() => void) => {
    if (!import.meta.client) return () => {}

    listeners.add(onMessageCallback as (data: unknown) => void)

    if (!socket.value) {
      establishConnection()
    }

    return () => {
      listeners.delete(onMessageCallback as (data: unknown) => void)
    }
  }

  return {
    connect,
    disconnect: disconnectNotificationSocket,
    isConnected
  }
}
