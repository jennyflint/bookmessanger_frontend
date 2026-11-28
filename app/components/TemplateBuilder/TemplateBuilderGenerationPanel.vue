<template>
  <div class="space-y-3">
    <!-- Not configured on the backend, or the options could not be loaded -->
    <p
      v-if="!generation.isAvailable"
      class="text-xs text-slate-500 dark:text-slate-400"
    >
      {{ generation.isOptionsLoading ? $t('template_builder.generate.loading') : $t('template_builder.generate.unavailable') }}
    </p>

    <template v-else-if="generation.options">
      <template-builder-segmented-field v-model="mode" :options="modeOptions" />

      <div>
        <label for="template-builder-prompt" class="sr-only">
          {{ $t('template_builder.generate.prompt_label') }}
        </label>
        <textarea
          id="template-builder-prompt"
          v-model="prompt"
          rows="3"
          :maxlength="generation.options.prompt_max_length"
          :placeholder="mode === 'refine'
            ? $t('template_builder.generate.placeholder_refine')
            : $t('template_builder.generate.placeholder_new')"
          :disabled="isBusy"
          class="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 outline-none focus:border-indigo-400 resize-y disabled:opacity-60"
          @keydown.ctrl.enter.prevent="generate"
          @keydown.meta.enter.prevent="generate"
        />
        <div class="flex justify-between gap-2 mt-0.5 text-[11px] text-slate-400">
          <span>{{ mode === 'refine' ? $t('template_builder.generate.hint_refine') : $t('template_builder.generate.hint_new') }}</span>
          <span class="flex-shrink-0 font-mono">{{ prompt.length }} / {{ generation.options.prompt_max_length }}</span>
        </div>
      </div>

      <div v-if="generation.options.providers.length > 1">
        <label for="template-builder-provider" class="block text-xs text-slate-600 dark:text-slate-400 mb-1">
          {{ $t('template_builder.generate.provider') }}
        </label>
        <select
          id="template-builder-provider"
          v-model="provider"
          :disabled="isBusy"
          class="w-full px-3 py-1.5 text-sm rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 outline-none disabled:opacity-60"
        >
          <option
            v-for="item in generation.options.providers"
            :key="item.value"
            :value="item.value">
            {{ item.label }}
          </option>
        </select>
      </div>

      <button
        type="button"
        class="w-full flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        :disabled="!canGenerate"
        @click="generate"
      >
        <svg
          v-if="isBusy"
          class="w-4 h-4 animate-spin"
          fill="none"
          viewBox="0 0 24 24">
          <circle
            class="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            stroke-width="4" />
          <path
            class="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
        <svg
          v-else
          class="w-4 h-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
        </svg>
        {{ isBusy ? $t('template_builder.generate.running', { seconds: elapsedSeconds }) : $t('template_builder.generate.button') }}
      </button>

      <p v-if="generation.isRunning" class="text-[11px] text-slate-400">
        {{ $t('template_builder.generate.running_hint') }}
      </p>

      <p
        class="text-xs"
        :class="generation.isLimitReached ? 'text-amber-600 dark:text-amber-400' : 'text-slate-400'"
      >
        {{ $t('template_builder.generate.usage', { used: generation.options.used_today, max: generation.options.daily_limit }) }}
      </p>
    </template>
  </div>
</template>

<script setup lang="ts">
import { toast } from 'vue-sonner'
import type { TemplateBuilderConfig, TemplateGenerationPayload } from '@/types/templateBuilder'

type GenerationMode = 'new' | 'refine'

const props = defineProps<{
  /** Current constructor settings, sent when refining the open design */
  config: TemplateBuilderConfig
}>()

const { t } = useI18n()
const generation = useTemplateGenerationStore()

const mode = ref<GenerationMode>('new')
const prompt = ref('')
const provider = ref('')

const modeOptions = computed(() => [
  { value: 'new' as const, label: t('template_builder.generate.modes.new') },
  { value: 'refine' as const, label: t('template_builder.generate.modes.refine') }
])

// The default provider, and again if the chosen one disappears from the list
watch(() => generation.options, (options) => {
  if (!options) return
  if (!options.providers.some(item => item.value === provider.value)) {
    provider.value = options.default_provider ?? options.providers[0]?.value ?? ''
  }
}, { immediate: true })

const isBusy = computed(() => generation.isStarting || generation.isRunning)

// Only the obvious cases are blocked here; short prompts and the rest are checked by the backend
const canGenerate = computed(() => {
  const options = generation.options
  if (!options || isBusy.value || generation.isLimitReached) return false
  const length = prompt.value.trim().length
  return length > 0 && prompt.value.length <= options.prompt_max_length
})

/* Seconds since the start, so a two-minute wait does not look frozen */
const now = ref(Date.now())
let ticker: ReturnType<typeof setInterval> | null = null

watch(() => generation.isRunning, (running) => {
  if (ticker) clearInterval(ticker)
  ticker = running ? setInterval(() => { now.value = Date.now() }, 1000) : null
  now.value = Date.now()
}, { immediate: true })

onBeforeUnmount(() => {
  if (ticker) clearInterval(ticker)
})

const elapsedSeconds = computed(() =>
  generation.startedAt ? Math.max(0, Math.floor((now.value - generation.startedAt) / 1000)) : 0
)

const generate = async (): Promise<void> => {
  if (!canGenerate.value) return

  const payload: TemplateGenerationPayload = {
    prompt: prompt.value.trim(),
    ...(provider.value ? { provider: provider.value } : {}),
    // A plain copy, so later edits in the constructor do not change the sent request
    ...(mode.value === 'refine' ? { config: JSON.parse(JSON.stringify(props.config)) as TemplateBuilderConfig } : {})
  }

  try {
    await generation.start(payload)
  } catch (err: unknown) {
    const message = getApiErrorMessage(err)
    toast.error(t('template_builder.generate.errors.start'), message ? { description: message } : {})
  }
}
</script>
