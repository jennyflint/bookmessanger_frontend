<template>
  <ul class="space-y-1">
    <li
      v-for="template in templates"
      :key="template.value"
      class="group flex items-center gap-2 pl-3 pr-1 py-1.5 rounded-lg border transition-colors"
      :class="template.value === activeValue
        ? 'border-indigo-400 bg-indigo-50 dark:bg-indigo-900/30'
        : 'border-slate-200 dark:border-slate-700 hover:border-indigo-300'"
    >
      <span
        class="flex-1 min-w-0 truncate text-sm"
        :class="template.value === activeValue
          ? 'font-semibold text-indigo-700 dark:text-indigo-300'
          : 'text-slate-700 dark:text-slate-200'"
        :title="template.label"
      >
        {{ template.label }}
      </span>

      <span
        v-if="template.value === activeValue"
        class="text-[10px] font-semibold uppercase tracking-wide text-indigo-500 flex-shrink-0"
      >
        {{ $t('template_builder.saved.editing_badge') }}
      </span>

      <button
        v-else
        type="button"
        class="flex-shrink-0 inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-md text-slate-500 hover:text-indigo-600 hover:bg-white dark:hover:bg-slate-800 transition-colors disabled:opacity-50"
        :disabled="busy"
        :aria-label="`${$t('template_builder.saved.edit')}: ${template.label}`"
        @click="emit('edit', template)"
      >
        <svg
          v-if="loadingValue === template.value"
          class="w-3.5 h-3.5 animate-spin"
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
          class="w-3.5 h-3.5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
        </svg>
        {{ $t('template_builder.saved.edit') }}
      </button>

      <button
        type="button"
        class="flex-shrink-0 p-1 rounded-md text-slate-400 hover:text-red-600 hover:bg-white dark:hover:bg-slate-800 transition-colors disabled:opacity-50"
        :disabled="busy"
        :aria-label="`${$t('buttons.delete')}: ${template.label}`"
        :title="$t('buttons.delete')"
        @click="emit('delete', template)"
      >
        <svg
          class="w-4 h-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
      </button>
    </li>
  </ul>
</template>

<script setup lang="ts">
import type { TemplateList } from '@/types/template'

defineProps<{
  templates: TemplateList[]
  /** The template open in the constructor */
  activeValue: string | null
  /** The template whose config is being fetched */
  loadingValue: string | null
  busy: boolean
}>()

const emit = defineEmits<{
  edit: [template: TemplateList]
  delete: [template: TemplateList]
}>()
</script>
