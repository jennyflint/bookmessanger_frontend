<template>
  <div class="flex flex-col sm:flex-row sm:items-center justify-between mb-3 px-4 py-3 bg-slate-100 dark:bg-slate-900 border border-b-0 border-slate-200 dark:border-slate-800 rounded-t-2xl gap-3 sm:gap-0">

    <div class="flex items-center space-x-2">
      <div class="flex space-x-1.5">
        <span class="w-3 h-3 rounded-full bg-red-400 block"/>
        <span class="w-3 h-3 rounded-full bg-amber-400 block"/>
        <span class="w-3 h-3 rounded-full bg-emerald-400 block"/>
      </div>
      <span class="text-xs font-bold sm:font-mono sm:font-normal text-slate-700 dark:text-slate-300 sm:text-slate-500 sm:dark:text-slate-400 ml-0 sm:ml-2 truncate max-w-[200px] md:max-w-xs">
        {{ bookTitle || 'book-preview' }}
      </span>
    </div>

    <div class="flex flex-wrap items-center gap-2 sm:gap-3">
  
      <div v-show="activeTab === 'templates'" class="order-last w-full flex items-center sm:order-none sm:w-auto">
        <label for="template-select" class="sr-only">
          {{ $t('template.label') }}
        </label>
    
        <div class="relative">
          <select 
            id="template-select"
            v-model="selectedTemplate"
            :disabled="templateStore.isLoading"
            class="appearance-none outline-none text-xs font-medium text-black bg-white px-3 py-1.5 pr-8 rounded-lg border border-slate-200 shadow-sm cursor-pointer hover:text-indigo-600 transition-colors w-full min-w-[100px] disabled:opacity-50 disabled:cursor-not-allowed"
            @change="handleTemplateChange"
          >
            <option value="" disabled>
              {{ $t('template.label') }}
            </option>
            <optgroup
              v-if="templateStore.customTemplates.length"
              :label="$t('template_builder.saved.title')"
            >
              <option
                v-for="template in templateStore.customTemplates"
                :key="template.value"
                :value="template.value"
              >
                {{ template.label }}
              </option>
            </optgroup>
            <optgroup
              v-if="templateStore.customTemplates.length"
              :label="$t('template.standard')"
            >
              <option
                v-for="template in templateStore.standardTemplates"
                :key="template.value"
                :value="template.value"
              >
                {{ template.label }}
              </option>
            </optgroup>
            <template v-else>
              <option
                v-for="template in templateStore.standardTemplates"
                :key="template.value"
                :value="template.value"
              >
                {{ template.label }}
              </option>
            </template>
          </select>
          
          <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-black">
            <svg
              v-if="templateStore.isLoading"
              class="w-3 h-3 animate-spin"
              viewBox="0 0 24 24">
              <circle
                class="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                stroke-width="4"
                fill="none"/>
              <path
                class="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
            </svg>
            
            <svg
              v-else
              class="w-3 h-3"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
      </div>

      <div
        role="tablist"
        class="flex items-center p-0.5 rounded-lg bg-slate-200 dark:bg-slate-800 mr-auto sm:mr-0"
      >
        <button
          v-for="tab in tabs"
          :id="`preview-tab-${tab.value}`"
          :key="tab.value"
          type="button"
          role="tab"
          aria-controls="preview-panel"
          :aria-selected="activeTab === tab.value"
          class="text-xs font-medium px-3 py-1 rounded-md transition-colors"
          :class="activeTab === tab.value
            ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm'
            : 'text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400'"
          @click="activeTab = tab.value"
        >
          {{ tab.label }}
        </button>
      </div>

      <div class="flex items-center space-x-2">
        <button
          v-if="activeTab === 'templates'"
          type="button"
          class="inline-flex items-center sm:space-x-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors bg-white dark:bg-slate-800 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm"
          :title="$t('template_builder.open')"
          @click="isBuilderOpen = true"
        >
          <svg
            class="w-3.5 h-3.5 hidden sm:block"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
          </svg>
          <span>{{ $t('template_builder.open') }}</span>
        </button>

        <button 
          v-if="bookModel?.lines?.length && activeTab === 'json'"
          class="inline-flex items-center space-x-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors bg-white dark:bg-slate-800 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm"
          :title="$t('buttons.copy')"
          @click="copyToClipboard"
        >
          <svg
            v-if="!isCopied"
            class="w-3.5 h-3.5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
          </svg>
          <svg
            v-else
            class="w-3.5 h-3.5 text-emerald-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M5 13l4 4L19 7" />
          </svg>
          <span class="hidden sm:inline">{{ isCopied ? $t('buttons.copied') : $t('buttons.copy') }}</span>
        </button>

        <button 
          v-if="bookModel?.lines?.length && activeTab === 'templates' && selectedTemplate"
          class="inline-flex items-center sm:space-x-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors bg-white dark:bg-slate-800 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm"
          :title="$t('buttons.download')"
          @click="isDownloadModalOpen = true"
        >
          <svg
            class="w-3.5 h-3.5 hidden sm:block"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
          <span>{{ $t('buttons.download') }}</span>
        </button>
      </div>

    </div>
  </div>

  <div
    id="preview-panel"
    role="tabpanel"
    :aria-labelledby="`preview-tab-${activeTab}`"
    class="relative rounded-b-2xl shadow-xl border border-slate-800 h-[550px] overflow-y-auto custom-scrollbar bg-slate-50 dark:bg-slate-800">
    <!-- Thousands of nodes: rendered on the first opening of the tab, then kept -->
    <book-model-preview-json v-if="isJsonOpened" v-show="activeTab === 'json'" />
    <book-model-preview-html
      v-show="activeTab === 'templates'"
      :is-initializing="isInitializing"
    />
  </div>

  <modal-download-component
    v-if="selectedTemplate"
    v-model="isDownloadModalOpen"
    :template-name="selectedTemplate"
    :book-id="id"
    @success="successDownload"
  />
  <!-- A large separate chunk: loaded on the first opening, or when it has a generation to finish -->
  <lazy-template-builder-modal-component
    v-if="isBuilderNeeded"
    v-model="isBuilderOpen"
    @saved="handleTemplateSaved"
    @deleted="handleTemplateDeleted"
  />
  <modal-notification-component
    v-model="isNotificationOpen"
    :title="$t('download_modal.success.title')"
    :message="$t('download_modal.success.message')"
    type="success"
  />
</template>

<script setup lang="ts">
import { toast } from 'vue-sonner'
import type { CustomTemplateResponse } from '@/types/templateBuilder'

type PreviewTab = 'json' | 'templates'

const { t } = useI18n()
const bookModelStore = useBookModelStore()
const templateStore = useTemplateStore()
const generationStore = useTemplateGenerationStore()
const { bookModel } = storeToRefs(bookModelStore)

const route = useRoute()
// A UUID string, checked by the page before anything is loaded
const id = String(route.params.id)

const activeTab = ref<PreviewTab>('templates')
const isJsonOpened = ref(false)
watch(activeTab, (tab) => {
  if (tab === 'json') isJsonOpened.value = true
})

const selectedTemplate = ref('')
const isCopied = ref(false)
// True from the first render until the default template has been fetched
const isInitializing = ref(true)

const isDownloadModalOpen = ref(false)
const isNotificationOpen = ref(false)
const isBuilderOpen = ref(false)
const isBuilderNeeded = ref(false)
watch(isBuilderOpen, (isOpen) => {
  if (isOpen) isBuilderNeeded.value = true
})

const tabs = computed<{ value: PreviewTab; label: string }[]>(() => [
  { value: 'templates', label: t('template.tab') },
  { value: 'json', label: 'JSON' }
])

// The store outlives the component, so drop the template left from a previous visit
templateStore.clearCurrentTemplate()

const bookTitle = computed(() => getBookTitle(bookModel.value?.book_name))

onMounted(async () => {
  // The constructor itself follows a generation started earlier and reports its result
  if (generationStore.hasUnfinished()) isBuilderNeeded.value = true

  await templateStore.fetchTemplates()

  const [firstTemplate] = templateStore.standardTemplates
  if (firstTemplate && !selectedTemplate.value) {
    selectedTemplate.value = firstTemplate.value
    await handleTemplateChange()
  }

  isInitializing.value = false
})

const copyToClipboard = async (): Promise<void> => {
  if (!bookModel.value?.lines) return
  
  try {
    await navigator.clipboard.writeText(JSON.stringify(toRaw(bookModel.value.lines), null, 2))
    isCopied.value = true
    setTimeout(() => { isCopied.value = false }, 2000)
  } catch (err) {
    console.error('Error copying to clipboard:', err)
  }
}

const handleTemplateChange = async (): Promise<void> => {
  const value = selectedTemplate.value
  if (!value) return
  const isApplied = await templateStore.fetchTemplateByValue(value)
  // Another template was chosen while this one was loading: that request owns the preview now
  if (!isApplied || selectedTemplate.value !== value) return

  // A custom template deleted elsewhere: tell the user and fall back to a standard one
  if (templateStore.isTemplateNotFound) {
    toast.error(t('template.not_found'))
    await templateStore.fetchTemplates()
    const fallback = templateStore.standardTemplates[0]?.value ?? ''
    if (fallback && fallback !== selectedTemplate.value) {
      selectedTemplate.value = fallback
      await templateStore.fetchTemplateByValue(fallback)
    }
  }
}

// A template made in the constructor is chosen at once, so the user sees it on the book
const handleTemplateSaved = async (template: CustomTemplateResponse): Promise<void> => {
  if (!template?.value) return
  selectedTemplate.value = template.value
  await handleTemplateChange()
}

// The deleted template cannot stay selected: fall back to the first standard one
const handleTemplateDeleted = async (value: string): Promise<void> => {
  if (selectedTemplate.value !== value) return
  selectedTemplate.value = templateStore.standardTemplates[0]?.value ?? ''
  if (selectedTemplate.value) {
    await handleTemplateChange()
  } else {
    templateStore.clearCurrentTemplate()
  }
}

const successDownload = (): void => {
  isNotificationOpen.value = true
}
</script>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
  height: 6px;
  width: 6px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: #dfe0e9; 
  border-radius: 0 0 2rem 2rem;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: #334155; 
  border-radius: 9999px;
}
.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: #475569;
}
</style>