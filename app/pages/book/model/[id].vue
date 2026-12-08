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
const router = useRouter()
const getRouteBaseName = useRouteBaseName()

// Leaving the book drops its model, so nothing else (an export started from the book list,
// another book) ever gets these characters. A locale switch stays on the same book: the
// edits are kept. Runs after the route has changed, so it checks where the user went.
onUnmounted(() => {
  const current = router.currentRoute.value
  const isSameBook = getRouteBaseName(current) === 'book-model-id'
    && String(current.params.id) === bookModelStore.bookId
  if (!isSameBook) bookModelStore.clearBookModel()
})

// The book name once the model is loaded, a generic title until then
useHead({
  title: () => getBookTitle(bookModelStore.bookModel?.book_name) || t('page_titles.book_model')
})
</script>
