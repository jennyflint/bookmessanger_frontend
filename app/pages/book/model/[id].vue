<template>
  <book-model-component />
</template>

<script setup lang="ts">
import { BOOK_NOT_FOUND_MESSAGE, isBookId } from '~/utils/bookId'

definePageMeta({
  // Not a UUID (e.g. an old numeric /book/model/199): a real 404 page, without calling the API
  validate: (route) =>
    isBookId(route.params.id) || { statusCode: 404, statusMessage: BOOK_NOT_FOUND_MESSAGE }
})

const { t } = useI18n()
const bookModelStore = useBookModelStore()

// The book name once the model is loaded, a generic title until then
useHead({
  title: () => getBookTitle(bookModelStore.bookModel?.book_name) || t('page_titles.book_model')
})
</script>
