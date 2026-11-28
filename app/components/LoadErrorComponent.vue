<template>
  <div
    role="alert"
    class="flex flex-col items-center justify-center gap-4 text-center py-16 px-6 rounded-2xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/30"
  >
    <p class="text-lg font-semibold text-red-700 dark:text-red-300">
      {{ $t('errors.something_went_wrong.title') }}
    </p>
    <p class="text-sm text-slate-600 dark:text-slate-400 max-w-md">
      {{ $t('errors.something_went_wrong.description') }}
    </p>
    <button
      type="button"
      class="px-5 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-colors disabled:opacity-50"
      :disabled="isRetrying"
      @click="emit('retry')"
    >
      {{ isRetrying ? $t('upload.loading') : $t('error.retry') }}
    </button>
  </div>
</template>

<script setup lang="ts">
/** "Something went wrong" with a retry button, for 5xx and network errors */
defineProps<{
  isRetrying?: boolean
}>()

const emit = defineEmits<{
  (e: 'retry'): void
}>()
</script>
