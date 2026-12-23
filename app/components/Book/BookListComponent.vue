<template>
  <div class="max-w-6xl mx-auto p-4 sm:p-6">
    <div class="flex items-center justify-between mb-6">
      <h2 class="text-2xl font-bold text-slate-800 dark:text-slate-100">
        {{ $t("book_list.uploaded_books") }}
      </h2>
      <span
        v-if="meta"
        class="px-3 py-1 bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300 rounded-full text-sm font-semibold"
      >
        {{ $t("total") }}: {{ meta.total }}
      </span>
    </div>

    <div v-if="error" class="p-4 mb-6 bg-red-50 text-red-600 dark:bg-red-900/30 dark:text-red-300 rounded-xl border border-red-200 dark:border-red-800">
      <p class="font-semibold">
        {{ $t("error.loading") }}
        <button class="underline" @click="refresh()">{{ $t("error.retry") }}</button>
      </p>
    </div>
    <div v-else-if="isLoading || (books && books.length > 0)" class="bg-white dark:bg-slate-800 shadow-sm border border-slate-200 dark:border-slate-700 rounded-2xl overflow-hidden">
      <div class="hidden md:grid grid-cols-12 bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 uppercase text-[11px] font-bold tracking-wider px-6 py-4">
        <div class="col-span-6">{{ $t("book.name") }}</div>
        <div class="col-span-2">{{ $t("book.status") }}</div>
        <div class="col-span-2">{{ $t("book.date") }}</div>
        <div class="col-span-2 text-right">{{ $t("book.actions") }}</div>
      </div>
      
      <template v-if="isLoading">
        <p class="sr-only" role="status">{{ $t("upload.loading") }}</p>
        <skeleton-book-table-list-component :count="params.limit ?? 5" aria-hidden="true" />
      </template>
      <!-- Hidden, not removed: a refresh must not close the modals opened from a row -->
      <book-list-rows-component v-show="!isLoading" @delete="openDeleteConfirm" />
    </div>

    <book-pagination-component
      :offset="params.offset"
      :limit="params.limit"
      :total="meta?.total"
      :pending="isLoading"
      @next="nextPage"
      @prev="prevPage"
    />

    <modal-confirm-component
      v-model="isConfirmDeleteOpen"
      :title="$t('common.confirm_delete')"
      :is-loading="isDeleting"
      :message="$t('book.confirm_delete_message', { name: bookToDelete?.original_name })"
      @confirm="executeDelete"
    />
  </div>
</template>

<script setup lang="ts">
import { toast } from "vue-sonner";
import type { RequestParams } from "~/types/api";
import type { BookDetailResponse } from "~/types/book";
import { isBookParsing } from "~/utils/bookActions";

const bookStore = useBookStore();
const { books, meta, isLoading, error } = storeToRefs(bookStore);

const bookService = useBookService();

const params = ref<RequestParams>({
  limit: 15,
  offset: 0,
  sort_by: "created_at",
  sort_desc: true,
});

const isConfirmDeleteOpen = ref(false);
const isDeleting = ref(false);
const bookToDelete = ref<BookDetailResponse | null>(null);

// The books live in the store, but the handler still has to return a value:
// with `undefined` the client fetches again during hydration and renders the skeleton
await useAsyncData("books-list", async () => {
  await bookStore.fetchBooks(params.value);
  return true;
}, { lazy: true });

const openDeleteConfirm = (book: BookDetailResponse): void => {
  bookToDelete.value = book;
  isConfirmDeleteOpen.value = true;
};

// `bookToDelete` stays: its name is still on screen while the modal fades out
const closeDeleteConfirm = (): void => {
  isConfirmDeleteOpen.value = false;
};

const executeDelete = async (): Promise<void> => {
  if (!bookToDelete.value) return;

  isDeleting.value = true;
  try {
    await bookService.deleteBook(bookToDelete.value.id)
    closeDeleteConfirm();
    await refresh();
  } catch (err) {
    console.error("Failed to delete book:", err);
    if (getApiErrorStatus(err) === 404) {
      // Already deleted (e.g. in another tab): the list is just out of date
      closeDeleteConfirm();
      await refresh();
    } else {
      // The modal stays open with the book, so "Delete" can simply be pressed again
      toast.error(getApiErrorMessage(err) || $t("book.delete_error"));
    }
  } finally {
    isDeleting.value = false;
  }
};

const refresh = async (): Promise<void> => {
  await bookStore.fetchBooks(params.value);

  // The page has become empty (its last book was deleted): show the last page that has books
  const { offset = 0, limit } = params.value;
  const total = meta.value?.total ?? 0;
  if (!error.value && books.value.length === 0 && offset > 0 && total > 0 && limit) {
    params.value.offset = Math.max(0, Math.floor((total - 1) / limit) * limit);
    await bookStore.fetchBooks(params.value);
  }
};

// Socket events sent before the connection (or while it was down) are lost, and nothing else
// would ever move a book out of "Processing": ask for the list once the socket is up
const { isConnected } = useNotificationSocket();
watch(isConnected, (connected) => {
  if (connected && books.value.some(isBookParsing)) {
    bookStore.fetchBooks(params.value, { silent: true });
  }
});

const nextPage = async (): Promise<void> => {
  if (params.value.offset === undefined || params.value.limit === undefined) return;
  if (meta.value && params.value.offset + params.value.limit < meta.value.total) {
    params.value.offset += params.value.limit;
    await refresh();
  }
};

const prevPage = async (): Promise<void> => {
  if (params.value.offset === undefined || params.value.limit === undefined) return;
  if (params.value.offset > 0) {
    params.value.offset = Math.max(0, params.value.offset - params.value.limit);
    await refresh();
  }
};

</script>
