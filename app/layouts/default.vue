<template>
  <div class="">
    <AppHeader />
    <div>
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
const config = useRuntimeConfig()
const { localeProperties } = useI18n()

// "<page> | <app name>" in the browser tab. Lives in the layout, so the error page gets it too.
useHead({
  htmlAttrs: { lang: () => localeProperties.value.language ?? localeProperties.value.code },
  titleTemplate: (title) => title ? `${title} | ${config.public.appName}` : config.public.appName
})
</script>
