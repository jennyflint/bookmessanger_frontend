<template>
  <label class="flex items-center justify-between gap-3 cursor-pointer">
    <span class="text-xs text-slate-600 dark:text-slate-400">{{ label }}</span>
    <input
      v-model="model"
      type="checkbox"
      class="w-4 h-4 accent-indigo-600 cursor-pointer"
    >
  </label>
</template>

<script setup lang="ts">
defineProps<{
  label: string
}>()

const model = defineModel<boolean>({ required: true })
</script>
