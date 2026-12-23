import type {
  TemplateGenerationPayload,
  TemplateGenerationState,
  TemplateGenerationStatus,
  TemplateLlmOptions
} from '@/types/templateBuilder'

/** The running request survives a page reload; the backend keeps its state for an hour */
const STORAGE_KEY = TEMPLATE_GENERATION_REQUEST_KEY
const KEEP_MS = 60 * 60 * 1000
/** No socket event for this long after the start or the last progress: ask the backend */
const STALE_AFTER_MS = 10_000
/** The GET fallback is never called more often than this */
const POLL_INTERVAL_MS = 3_000
const WATCHDOG_TICK_MS = 1_000

interface StoredRequest {
  id: string
  startedAt: number
}

const isFinal = (status: TemplateGenerationStatus): boolean => status === 'completed' || status === 'failed'

/**
 * Template generation with an LLM.
 *
 * The POST only starts the work; progress and the result arrive on the notification socket.
 * When the socket is silent for too long or reconnects, the state is read with a GET instead.
 * A finished result waits in `result` until the constructor applies it, so it is not lost
 * when the user closes the constructor while the model is still working.
 */
export const useTemplateGenerationStore = defineStore('templateGeneration', () => {
  const templateService = useTemplateService()
  const { connect, isConnected } = useNotificationSocket()

  const options = ref<TemplateLlmOptions | null>(null)
  const isOptionsLoading = ref(false)

  const requestId = ref<string | null>(null)
  const status = ref<TemplateGenerationStatus | null>(null)
  const receivedChars = ref(0)
  const startedAt = ref<number | null>(null)
  const isStarting = ref(false)
  /** Finished generation the constructor has not taken yet */
  const result = ref<TemplateGenerationState | null>(null)

  const isRunning = computed(() => requestId.value !== null)
  const isAvailable = computed(() => Boolean(options.value?.providers.length))
  const isLimitReached = computed(() =>
    options.value !== null && options.value.used_today >= options.value.daily_limit
  )

  let unsubscribe: (() => void) | null = null
  let watchdog: ReturnType<typeof setInterval> | null = null
  let lastSignalAt = 0
  let lastPollAt = 0
  let isPolling = false

  /* ===== Options ===== */

  const fetchOptions = async (): Promise<void> => {
    isOptionsLoading.value = true
    try {
      options.value = await templateService.getLlmOptions()
    } catch (err: unknown) {
      // Treated as "not available": the constructor works as before without it
      options.value = null
      console.error(err)
    } finally {
      isOptionsLoading.value = false
    }
  }

  /* ===== Remembering the running request ===== */

  const remember = (id: string, startedAtMs: number): void => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ id, startedAt: startedAtMs } satisfies StoredRequest))
    } catch {
      // Without storage the generation is only lost on a page reload
    }
  }

  const forget = (): void => {
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      // Nothing to clean then
    }
  }

  /* ===== Tracking ===== */

  const stopTracking = (): void => {
    if (watchdog) clearInterval(watchdog)
    watchdog = null
    unsubscribe?.()
    unsubscribe = null
  }

  const finish = (state: TemplateGenerationState): void => {
    stopTracking()
    forget()
    requestId.value = null
    status.value = state.status
    result.value = state
    // The daily counter has changed
    fetchOptions()
  }

  /** `fromSocket`: only socket events prove the socket works, a GET answer does not */
  const handleState = (state: TemplateGenerationState, fromSocket: boolean): void => {
    if (!requestId.value || state.request_id !== requestId.value) return
    if (fromSocket) lastSignalAt = Date.now()

    if (isFinal(state.status)) {
      finish(state)
      return
    }

    status.value = state.status
    if (typeof state.received_chars === 'number') receivedChars.value = state.received_chars
  }

  const poll = async (): Promise<void> => {
    const id = requestId.value
    if (!id || isPolling) return

    isPolling = true
    lastPollAt = Date.now()
    try {
      handleState(await templateService.getTemplateGeneration(id), false)
    } catch (err: unknown) {
      // 404: expired or unknown, there is nothing more to wait for
      if (getApiErrorStatus(err) === 404 && requestId.value === id) {
        finish({ request_id: id, status: 'failed', detail: getApiErrorMessage(err) })
      }
    } finally {
      isPolling = false
    }
  }

  const onSocketMessage = (data: unknown): void => {
    const event = data as Partial<TemplateGenerationState> & { type?: string }
    if (event?.type === 'template_generation' && typeof event.request_id === 'string' && event.status) {
      handleState(event as TemplateGenerationState, true)
    }
  }

  const startTracking = (id: string, startedAtMs: number): void => {
    stopTracking()
    requestId.value = id
    status.value = 'pending'
    receivedChars.value = 0
    startedAt.value = startedAtMs
    result.value = null
    lastSignalAt = Date.now()
    lastPollAt = 0

    unsubscribe = connect(onSocketMessage)
    watchdog = setInterval(() => {
      const now = Date.now()
      if (now - lastSignalAt >= STALE_AFTER_MS && now - lastPollAt >= POLL_INTERVAL_MS) poll()
    }, WATCHDOG_TICK_MS)
  }

  // Events sent while the socket was down are lost: read the state right after it is back
  watch(isConnected, (connected, wasConnected) => {
    if (connected && !wasConnected && requestId.value) poll()
  })

  /* ===== Public actions ===== */

  /** Starts a generation. Errors (400/409/429) are thrown to the caller with the backend `detail` */
  const start = async (payload: TemplateGenerationPayload): Promise<void> => {
    isStarting.value = true
    try {
      const { request_id: id } = await templateService.generateTemplate(payload)
      const now = Date.now()
      startTracking(id, now)
      remember(id, now)
      fetchOptions()
    } finally {
      isStarting.value = false
    }
  }

  /** The request remembered before a page reload, unless the backend has forgotten it already */
  const readRemembered = (): StoredRequest | null => {
    let stored: StoredRequest | null = null
    try {
      stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as StoredRequest | null
    } catch {
      return null
    }
    if (!stored?.id || typeof stored.startedAt !== 'number') return null
    if (Date.now() - stored.startedAt > KEEP_MS) {
      forget()
      return null
    }
    return stored
  }

  /** True when a generation is running, or its result has not been applied yet. Browser only */
  const hasUnfinished = (): boolean =>
    requestId.value !== null || result.value !== null || readRemembered() !== null

  /** Picks up a generation started before a page reload */
  const resume = (): void => {
    if (!import.meta.client || requestId.value) return

    const stored = readRemembered()
    if (!stored) return

    startTracking(stored.id, stored.startedAt)
    poll()
  }

  /** Hands the finished result over once; the caller applies or reports it */
  const takeResult = (): TemplateGenerationState | null => {
    const finished = result.value
    result.value = null
    return finished
  }

  return {
    options,
    isOptionsLoading,
    requestId,
    status,
    receivedChars,
    startedAt,
    isStarting,
    result,
    isRunning,
    isAvailable,
    isLimitReached,

    fetchOptions,
    start,
    hasUnfinished,
    resume,
    takeResult
  }
})
