<template>
  <div class="flex items-center justify-between gap-3">
    <label :for="id" class="text-xs text-slate-600 dark:text-slate-400 truncate">
      {{ label }}
    </label>
    <div class="flex items-center gap-1.5 flex-shrink-0">
      <input
        :id="id"
        v-model="model"
        type="color"
        class="w-7 h-7 p-0 border border-slate-200 dark:border-slate-600 rounded-md cursor-pointer bg-transparent"
      >
      <input
        :value="model"
        type="text"
        maxlength="9"
        spellcheck="false"
        :aria-label="label"
        class="w-[76px] px-2 py-1 text-xs font-mono rounded-md border outline-none bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:border-indigo-400"
        :class="isValid ? 'border-slate-200 dark:border-slate-600' : 'border-red-400'"
        @input="onTextInput"
      >
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  label: string
}>()

const model = defineModel<string>({ required: true })
const id = useId()

const HEX_COLOR = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i
const isValid = ref(true)

// The text field only updates the model with a complete colour, so the preview never gets a broken value
const onTextInput = (event: Event): void => {
  let value = (event.target as HTMLInputElement).value.trim()
  if (value && !value.startsWith('#')) value = `#${value}`

  isValid.value = HEX_COLOR.test(value)
  if (!isValid.value) return

  // <input type="color"> understands only the 6-digit form
  model.value = value.length === 4
    ? `#${value.slice(1).split('').map(c => c + c).join('')}`.toLowerCase()
    : value.toLowerCase()
}

watch(model, () => {
  isValid.value = true
})
</script>
