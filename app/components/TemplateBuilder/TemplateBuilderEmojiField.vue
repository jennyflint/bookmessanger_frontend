<template>
  <div>
    <label :for="id" class="block text-xs text-slate-600 dark:text-slate-400 mb-1">
      {{ label }}
    </label>
    <input
      :id="id"
      :value="text"
      type="text"
      class="w-full px-3 py-1.5 text-base rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 outline-none focus:border-indigo-400"
      @input="onInput"
    >
    <p class="mt-1 text-[11px] text-slate-400">
      {{ $t('template_builder.hints.emoji') }}
    </p>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  label: string
}>()

const model = defineModel<string[]>({ required: true })
const id = useId()

const text = ref(model.value.join(' '))

const onInput = (event: Event): void => {
  text.value = (event.target as HTMLInputElement).value
  model.value = text.value.split(/\s+/).filter(Boolean).slice(0, 20)
}

// A preset or reset replaces the list from outside
watch(model, (value) => {
  if (value.join(' ') !== text.value.split(/\s+/).filter(Boolean).join(' ')) {
    text.value = value.join(' ')
  }
})
</script>
