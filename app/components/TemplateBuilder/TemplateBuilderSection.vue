<template>
  <details
    class="group border-b border-slate-200 dark:border-slate-700 last:border-b-0"
    :open="open"
  >
    <summary class="flex items-center justify-between px-4 py-3 cursor-pointer select-none list-none text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/60">
      {{ title }}
      <svg
        class="w-4 h-4 text-slate-400 transition-transform group-open:rotate-180"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M19 9l-7 7-7-7" />
      </svg>
    </summary>
    <div class="px-4 pb-4 pt-1 space-y-3">
      <slot />
    </div>
  </details>
</template>

<script setup lang="ts">
withDefaults(defineProps<{
  title: string
  open?: boolean
}>(), {
  open: false
})
</script>

<style scoped>
summary::-webkit-details-marker {
  display: none;
}
</style>
