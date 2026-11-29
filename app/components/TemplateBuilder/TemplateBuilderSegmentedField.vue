<template>
  <div>
    <span v-if="label" class="block text-xs text-slate-600 dark:text-slate-400 mb-1">
      {{ label }}
    </span>
    <div
      class="grid gap-1"
      :style="{ gridTemplateColumns: `repeat(${Math.min(options.length, columns ?? options.length)}, minmax(0, 1fr))` }"
    >
      <button
        v-for="option in options"
        :key="option.value"
        type="button"
        class="text-xs py-1.5 px-1 rounded-md border transition-colors truncate"
        :class="model === option.value
          ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30'
          : 'border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:border-indigo-300'"
        :aria-pressed="model === option.value"
        @click="model = option.value"
      >
        {{ option.label }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts" generic="T extends string">
defineProps<{
  label?: string
  options: { value: T; label: string }[]
  /** Buttons per row; the rest wrap. All in one row by default */
  columns?: number
}>()

const model = defineModel<T>({ required: true })
</script>
