<template>
  <div>
    <div class="flex items-center justify-between mb-1">
      <label :for="id" class="text-xs text-slate-600 dark:text-slate-400">
        {{ label }}
      </label>
      <span class="text-xs font-mono text-slate-500 dark:text-slate-400">
        {{ model }}{{ unit }}
      </span>
    </div>
    <input
      :id="id"
      v-model.number="model"
      type="range"
      :min="min"
      :max="max"
      :step="step"
      class="w-full accent-indigo-600 cursor-pointer"
    >
  </div>
</template>

<script setup lang="ts">
withDefaults(defineProps<{
  label: string
  min: number
  max: number
  step?: number
  unit?: string
}>(), {
  step: 1,
  unit: ''
})

const model = defineModel<number>({ required: true })
const id = useId()
</script>
