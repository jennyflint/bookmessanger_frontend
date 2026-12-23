<template>
  <div class="relative w-full h-full min-h-[500px] flex flex-col bg-white rounded-b-2xl overflow-hidden">
    <!-- Sandboxed, without allow-same-origin: the template HTML never touches the app DOM -->
    <iframe
      v-if="templateStore.currentTemplateCode && !isFetching"
      ref="frame"
      :src="frameSrc"
      class="w-full h-full min-h-[550px] border-0"
      title="Template Preview"
      sandbox="allow-scripts"
    />

    <div
      v-else-if="!isFetching && templateStore.isTemplateNotFound"
      role="alert"
      class="flex items-center justify-center h-full p-12 text-slate-500 font-mono bg-slate-50 dark:bg-slate-900"
    >
      {{ $t('template.not_found') }}
    </div>

    <!-- 5xx or network error: say so and offer a retry, never a silent empty preview -->
    <div
      v-else-if="!isFetching && templateStore.codeError && templateStore.currentTemplateValue"
      class="flex items-center justify-center h-full p-6 bg-slate-50 dark:bg-slate-900"
    >
      <load-error-component class="w-full max-w-md" @retry="retryTemplate" />
    </div>

    <div v-else-if="!isFetching" class="flex items-center justify-center h-full p-12 text-slate-400 font-mono bg-slate-50 dark:bg-slate-900">
      {{ $t('template.select_to_preview') }}
    </div>

    <!-- Covers the iframe until it has finished rendering -->
    <div 
      v-if="isLoaderVisible" 
      role="status"
      class="absolute inset-0 flex items-center justify-center p-12 text-slate-500 bg-slate-50 dark:bg-slate-900"
    >
      <div class="flex flex-col items-center gap-3">
        <svg
          class="animate-spin h-8 w-8 text-indigo-500"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24">
          <circle
            class="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            stroke-width="4"/>
          <path
            class="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
        </svg>
        <span class="animate-pulse">
          {{ isFetching ? $t('template.loading') : $t('template.generating_preview') }}
        </span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">

const props = defineProps<{
  isInitializing?: boolean
}>()

const { t } = useI18n()
const templateStore = useTemplateStore()
const bookModelStore = useBookModelStore()
const processedTemplateCode = computed(() => {
  const code = templateStore.currentTemplateCode
  const model = bookModelStore.bookModel
  if (!code || !model) return ''
  // Raw lines: they are never edited, and reading them through reactive proxies is slow
  const html = fillTemplateData(code, { ...model, lines: toRaw(model.lines) }, getBookTitle(model.book_name))
  return appendPreviewNote(html, t('template.partial_preview'))
})

const frame = ref<HTMLIFrameElement | null>(null)
const isFrameLoaded = ref(false)
const isMounted = ref(false)
/** Bumped for every new HTML, which reloads the frame host */
const frameVersion = ref(0)
// Only after mounting: a host loaded before hydration would announce itself to nobody
const frameSrc = computed(() => (isMounted.value ? templateFrameSrc(frameVersion.value) : undefined))

// Only the code of the shown template matters here, not a refresh of the template list
const isFetching = computed(() => props.isInitializing || templateStore.isCodeLoading || !bookModelStore.bookModel)
const isLoaderVisible = computed(() =>
  isFetching.value || (Boolean(templateStore.currentTemplateCode) && !isFrameLoaded.value)
)

watch(processedTemplateCode, () => {
  isFrameLoaded.value = false
  frameVersion.value += 1
})

const retryTemplate = (): void => {
  const value = templateStore.currentTemplateValue
  if (value) templateStore.fetchTemplateByValue(value)
}

const onMessage = (event: MessageEvent): void => {
  const type = getTemplateFrameEvent(event, frame.value)
  if (type === 'host-ready') sendHtmlToTemplateFrame(frame.value, processedTemplateCode.value)
  if (type === 'rendered') isFrameLoaded.value = true
}

onMounted(() => {
  window.addEventListener('message', onMessage)
  isMounted.value = true
})
onBeforeUnmount(() => window.removeEventListener('message', onMessage))
</script>

<style scoped>
iframe {
  display: block;
  background-color: white;
}
</style>