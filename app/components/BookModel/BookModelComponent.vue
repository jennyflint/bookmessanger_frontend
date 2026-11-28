<template>
  <div>
    <div class="max-w-6xl mx-auto p-4 sm:p-6">
      <!-- 5xx or network error: never an empty screen -->
      <load-error-component
        v-if="loadFailed"
        :is-retrying="modelStatus === 'pending'"
        @retry="refreshModel()"
      />

      <template v-else>
        <div class="pb-2">
          <book-model-character-list-component v-if="!isAvatarPending" />
          <skeleton-character-list-component v-else :count="16" />
        </div>

        <book-model-sentence-component />
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { BookModel } from "~/types/bookModel";
import type { AvatarItems } from "~/types/avatar";

const route = useRoute();
// The page has already checked that this is a UUID (definePageMeta validate)
const id = computed(() => String(route.params.id));

const bookModelService = useBookModelService();
const avatarService = useAvatarService();
const bookModelStore = useBookModelStore();

// Reset on setup, not on unmount: switching locale remounts the page and the
// old instance unmounts after the new one has already filled the store.
bookModelStore.clearBookModel();

const {
  data: response,
  error: modelError,
  status: modelStatus,
  refresh: refreshModel,
} = await useAsyncData<BookModel>(
  () => `book-model-${id.value}`,
  async () => {
    try {
      return await bookModelService.getBookModel(id.value);
    } catch (err: unknown) {
      // Unknown, foreign and malformed ids all get a 404: show the "book not found" page.
      // Works during SSR too, so the response has a real 404 status.
      if (getApiErrorStatus(err) === 404) showError(createBookNotFoundError());
      throw err;
    }
  },
  { lazy: true }
);

/**
 * 5xx and network errors. A 404 has its own page; a 401 is refreshed by useApi,
 * or the session is over and the user is already on the way to the login page.
 */
const loadFailed = computed(() => {
  const err = modelError.value;
  if (!err) return false;
  const cause = (err as { cause?: unknown }).cause ?? err;
  if (cause instanceof SessionExpiredError) return false;
  const status = getApiErrorStatus(err) ?? getApiErrorStatus(cause);
  return status !== 404 && status !== 401;
});

const {
  data: avatarResponse,
  pending: isAvatarPending,
} = await useAsyncData<AvatarItems>(
  "avatar-list",
  () => avatarService.getAvatarList(100),
  { lazy: true }
);

watch(
  response,
  (newData) => {
    if (newData) {
      bookModelStore.setBookModel(newData);
      if (bookModelStore.availableAvatars) {
        bookModelStore.assignAvatarsToCharacters();
      }
    }
  },
  { immediate: true }
);

watch(
  avatarResponse,
  (newData) => {
    if (newData && newData.items) {
      bookModelStore.setAvailableAvatars(newData);
      if (bookModelStore.bookModel) {
        bookModelStore.assignAvatarsToCharacters();
      }
    }
  },
  { immediate: true }
);
</script>