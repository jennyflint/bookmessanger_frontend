<template>
  <div>
    <book-upload-component />
    <book-list-component />
  </div>
</template>

<script setup lang="ts">
const { t } = useI18n()

useHead({ title: () => t('page_titles.dashboard') })
</script>
