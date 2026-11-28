<template>
  <NuxtLayout>
    <div class="max-w-xl mx-auto px-6 py-20 text-center">
      <p class="text-6xl font-extrabold text-indigo-500/80">{{ statusCode }}</p>

      <h1 class="mt-4 text-2xl font-bold text-slate-800 dark:text-slate-100">
        {{ title }}
      </h1>
      <p class="mt-3 text-slate-600 dark:text-slate-400">
        {{ description }}
      </p>

      <div class="mt-8 flex flex-wrap items-center justify-center gap-3">
        <button
          v-if="!isNotFound"
          type="button"
          class="px-5 py-2.5 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-colors"
          @click="retry"
        >
          {{ $t('error.retry') }}
        </button>
        <button
          type="button"
          class="px-5 py-2.5 text-sm font-medium rounded-xl border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          @click="goToBooks"
        >
          {{ $t('errors.back_to_books') }}
        </button>
      </div>
    </div>
  </NuxtLayout>
</template>

<script setup lang="ts">
import type { NuxtError } from '#app'
import { BOOK_NOT_FOUND_MESSAGE, BOOK_NOT_FOUND_REASON } from '~/utils/bookId'

/**
 * Error page: 404 for a book that does not exist (or is not yours, or has an old
 * numeric id), 404 for an unknown page, and "something went wrong" for the rest.
 * The server sends it with the real HTTP status.
 */
const props = defineProps<{
  error: NuxtError
}>()

const { t } = useI18n()
const localePath = useLocalePath()

const statusCode = computed(() => props.error.statusCode || 500)
const isNotFound = computed(() => statusCode.value === 404)

const isBookNotFound = computed(() => {
  if (!isNotFound.value) return false
  const data = props.error.data as { reason?: unknown } | string | undefined
  const reason = typeof data === 'object' && data !== null ? data.reason : undefined
  return reason === BOOK_NOT_FOUND_REASON || props.error.statusMessage === BOOK_NOT_FOUND_MESSAGE
})

const title = computed(() => {
  if (isBookNotFound.value) return t('errors.book_not_found.title')
  if (isNotFound.value) return t('errors.page_not_found.title')
  return t('errors.something_went_wrong.title')
})

const description = computed(() => {
  if (isBookNotFound.value) return t('errors.book_not_found.description')
  if (isNotFound.value) return t('errors.page_not_found.description')
  return t('errors.something_went_wrong.description')
})

useHead({ title })

const goToBooks = (): Promise<void> => clearError({ redirect: localePath('/dashboard') })

// Loads the same URL again from scratch
const retry = async (): Promise<void> => {
  await clearError()
  if (import.meta.client) window.location.reload()
}
</script>
