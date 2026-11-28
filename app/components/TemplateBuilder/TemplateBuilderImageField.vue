<template>
  <div>
    <span class="block text-xs text-slate-600 dark:text-slate-400 mb-1">
      {{ label }}
    </span>

    <div class="flex items-center gap-3">
      <div
        class="w-16 h-12 flex-shrink-0 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-100 dark:bg-slate-900 bg-center bg-cover flex items-center justify-center text-slate-400"
        :style="model ? { backgroundImage: `url(&quot;${model}&quot;)` } : {}"
      >
        <svg
          v-if="!model && !isProcessing"
          class="w-5 h-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
        <svg
          v-if="isProcessing"
          class="w-5 h-5 animate-spin text-indigo-500"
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
      </div>

      <div class="flex flex-wrap gap-1.5">
        <button
          type="button"
          class="text-xs font-medium px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:text-indigo-600 hover:border-indigo-400 transition-colors disabled:opacity-50"
          :disabled="isProcessing"
          @click="fileInput?.click()"
        >
          {{ model ? $t('template_builder.image.replace') : $t('template_builder.image.upload') }}
        </button>
        <button
          v-if="model"
          type="button"
          class="text-xs font-medium px-2.5 py-1.5 rounded-lg text-slate-500 hover:text-red-600 transition-colors disabled:opacity-50"
          :disabled="isProcessing"
          @click="model = ''"
        >
          {{ $t('buttons.delete') }}
        </button>
      </div>
    </div>

    <p class="mt-1 text-[11px]" :class="error ? 'text-red-500' : 'text-slate-400'">
      {{ error || $t('template_builder.image.hint') }}
    </p>

    <input
      ref="fileInput"
      type="file"
      class="hidden"
      :accept="TEMPLATE_BUILDER_IMAGE_ACCEPT"
      @change="onFileChange"
    >
  </div>
</template>

<script setup lang="ts">
defineProps<{
  label: string
}>()

const model = defineModel<string>({ required: true })

const { t } = useI18n()
const fileInput = ref<HTMLInputElement | null>(null)
const isProcessing = ref(false)
const error = ref('')

const onFileChange = async (event: Event): Promise<void> => {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  // Lets the same file be picked again after deleting it
  input.value = ''
  if (!file) return

  error.value = ''
  isProcessing.value = true
  try {
    model.value = await prepareTemplateBuilderImage(file)
  } catch (err: unknown) {
    const reason = err instanceof TemplateBuilderImageException ? err.reason : 'unreadable'
    error.value = t(`template_builder.image.errors.${reason}`)
  } finally {
    isProcessing.value = false
  }
}
</script>
