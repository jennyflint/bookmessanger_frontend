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

// "<page> | <app name>" in the browser tab. Lives in the layout, so the error page gets it too.
useHead({
  titleTemplate: (title) => title ? `${title} | ${config.public.appName}` : config.public.appName
})
</script>
