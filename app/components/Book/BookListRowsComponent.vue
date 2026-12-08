<template>
  <div class="divide-y divide-slate-100 dark:divide-slate-700">
    <div
      v-for="book in bookStore.books"
      :key="book.id"
      :class="[
        'grid grid-cols-[minmax(0,1fr)_auto] md:grid-cols-12 items-center px-6 py-4 transition-all gap-x-2 gap-y-4 md:gap-0',
        canOpenBook(book)
          ? 'cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700/50 hover:shadow-sm'
          : 'hover:bg-slate-50/30 dark:hover:bg-slate-700/10',
        !canOpenBook(book) && !isBookExpired(book) && 'opacity-85',
      ]"
      @click="navigateToBook(book)"
    >
      <div :class="['md:col-span-6 flex items-center space-x-3 overflow-hidden', getMutedClass(book)]">
        <div
          :class="[
            'p-2 rounded-lg shrink-0',
            getBookIconClass(book),
          ]"
        >
          <svg
            class="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="1.5"
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        <div class="min-w-0">
          <div class="truncate font-medium text-slate-800 dark:text-slate-200" :title="book.original_name">
            {{ book.original_name }}
          </div>
          <span
            :class="[
              'inline-block mt-1 px-1.5 py-0.5 rounded text-[10px] font-semibold border',
              getParserBadgeClass(book),
            ]"
            :title="$t('parser.badge_title')"
          >
            {{ getParserBadge(book) }}
          </span>
          <p
            v-if="isBookExpired(book)"
            class="mt-1 text-xs text-slate-500 dark:text-slate-400 whitespace-normal"
          >
            {{ $t("book.expired_hint") }}
          </p>
          <p
            v-else-if="getParsingError(book)"
            class="mt-1 text-xs text-red-600 dark:text-red-400 line-clamp-2 whitespace-normal"
            :title="getParsingError(book) ?? undefined"
          >
            {{ $t("book.parse_error", { error: getParsingError(book) }) }}
          </p>
        </div>
      </div>
      
      <div :class="['col-span-2 flex md:block items-center justify-between', getMutedClass(book)]">
        <span class="md:hidden text-xs text-slate-400 font-medium mr-2">{{ $t("book.status") }}:</span>
        <span
          v-if="isBookExpired(book)"
          :class="EXPIRED_BADGE_CLASS"
          class="inline-flex items-center gap-1.5 px-2 py-1 rounded text-[10px] font-bold border uppercase tracking-tight"
          :title="$t('book.expired_hint')"
        >
          {{ $t("status_list.expired") }}
        </span>
        <span
          v-else
          :class="getStatusClass(book)"
          class="inline-flex items-center gap-1.5 px-2 py-1 rounded text-[10px] font-bold border uppercase tracking-tight"
        >
          <svg
            v-if="isStatusInProgress(book)"
            class="w-3 h-3 shrink-0 animate-spin"
            fill="none"
            viewBox="0 0 24 24"
            aria-hidden="true">
            <circle
              class="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              stroke-width="4" />
            <path
              class="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          {{ getStatusLabel(book) }}
        </span>
      </div>
      
      <div :class="['col-span-2 text-xs text-slate-500 dark:text-slate-400 flex md:block items-center justify-between', getMutedClass(book)]">
        <span class="md:hidden text-xs text-slate-400 font-medium mr-2">{{ $t("book.date") }}:</span>
        <ClientOnly fallback-tag="span" fallback="...">
          {{ formatDate(book.created_at) }}
        </ClientOnly>
      </div>

      <div class="col-start-2 row-start-1 self-start -mt-1.5 -mr-2 md:col-span-2 md:row-start-auto md:self-center md:mt-0 md:mr-0 flex items-center justify-end md:space-x-2" @click.stop>
        <button
          v-if="canOpenBook(book)"
          class="p-2 rounded-xl text-slate-400 hover:text-emerald-500 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
          @click="openDownloadPopup(book)"
        >
          <svg
            class="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
        </button>

        <button
          v-if="!isBookExpired(book) && canReparse(book)"
          class="p-2 rounded-xl text-slate-400 hover:text-indigo-500 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
          :title="$t('reparse.button')"
          :aria-label="$t('reparse.button')"
          @click="openReparseModal(book)"
        >
          <svg
            class="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </button>

        <button
          class="p-2 rounded-xl text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
          @click="$emit('delete', book)"
        >
          <svg
            class="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>
    </div>

    <modal-download-component
      v-if="selectedBook"
      v-model="isOpenDownloadPopup"
      :book-id="selectedBook.id"
    />

    <modal-confirm-component
      v-model="isReparseModalOpen"
      variant="primary"
      :title="$t('reparse.title')"
      :message="$t('reparse.message', { name: bookToReparse?.original_name })"
      :confirm-label="$t('reparse.confirm')"
      :is-loading="isReparsing"
      @confirm="executeReparse"
    >
      <book-parser-select-component
        v-model:mode="reparseMode"
        v-model:provider="reparseProvider"
        :disabled="isReparsing"
        compact
      />
    </modal-confirm-component>
  </div>
</template>

<script setup lang="ts">
import { toast } from "vue-sonner";
import { useBookStore } from '~/stores/book';
import { useParserOptionsStore } from "~/stores/parserOptions";
import type { BookDetailResponse, ParserMode, ReparseBookParams } from "~/types/book";
import type { ActionResponse } from "~/types/action";
import { BOOK_PARSING_ACTION, getLatestAction } from "~/utils/bookActions";
import { getApiErrorDetail, getApiErrorMessage, getApiErrorStatus } from "~/utils/apiError";
import { isKnownParserMode, usesLlm } from "~/utils/parserMode";

const bookStore = useBookStore();
const parserOptionsStore = useParserOptionsStore();
const bookService = useBookService();
const localePath = useLocalePath();
const { locale } = useI18n();

defineEmits<{
  'delete': [book: BookDetailResponse];
}>();

const selectedBook = ref<BookDetailResponse | null>(null);
const isOpenDownloadPopup = ref(false);

const isReparseModalOpen = ref(false);
const isReparsing = ref(false);
const bookToReparse = ref<BookDetailResponse | null>(null);
const reparseMode = ref<ParserMode>("spacy");
const reparseProvider = ref<string | null>(null);

const IN_PROGRESS_STATUSES = new Set(["new", "pending", "processing"]);

onMounted(() => {
  // Cached in the store: the reparse modal opens with options already loaded
  parserOptionsStore.fetchOptions();
});

// Its files are gone: every action but Delete answers 404
const isBookExpired = (book: BookDetailResponse): boolean => book.status === "expired";

// Same slate style as a "removed" export in the downloads modal
const EXPIRED_BADGE_CLASS = "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-600";

// Dimmed but readable; the Delete button keeps full contrast
const getMutedClass = (book: BookDetailResponse): string => (isBookExpired(book) ? "opacity-60" : "");

const getBookIconClass = (book: BookDetailResponse): string => {
  if (isBookExpired(book)) return "bg-slate-100 text-slate-500 dark:bg-slate-700/50 dark:text-slate-400";
  return isBookCompleted(book)
    ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400"
    : "bg-indigo-50 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400";
};

const getLatestParsingAction = (book: BookDetailResponse): ActionResponse | undefined =>
  getLatestAction(book.actions, BOOK_PARSING_ACTION);

const PARSER_BADGE_CLASSES: Record<ParserMode, string> = {
  spacy: "bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-600",
  spacy_llm: "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-900/30 dark:text-indigo-300 dark:border-indigo-800",
  llm: "bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-900/30 dark:text-violet-300 dark:border-violet-800",
};

// An unknown mode from a newer backend is shown as Lite rather than breaking the row
const getBookParserMode = (book: BookDetailResponse): ParserMode =>
  isKnownParserMode(book.parser_mode) ? book.parser_mode : "spacy";

const getParserBadge = (book: BookDetailResponse): string =>
  $t(`parser.badge.${getBookParserMode(book)}`);

const getParserBadgeClass = (book: BookDetailResponse): string =>
  PARSER_BADGE_CLASSES[getBookParserMode(book)];

const getParsingError = (book: BookDetailResponse): string | null => {
  const action = getLatestParsingAction(book);
  if (action?.status !== "failed") return null;
  return action.error_message || $t("notifications.book_model_error");
};

const canReparse = (book: BookDetailResponse): boolean => {
  const action = getLatestParsingAction(book);
  return !action || !IN_PROGRESS_STATUSES.has(action.status);
};

const openReparseModal = (book: BookDetailResponse): void => {
  bookToReparse.value = book;
  reparseMode.value = getBookParserMode(book);
  reparseProvider.value = book.llm_provider ?? null;
  isReparseModalOpen.value = true;
};

// Without changes send no body, so the backend reuses the values saved with the book
const buildReparseOptions = (book: BookDetailResponse): ReparseBookParams | undefined => {
  const savedMode = getBookParserMode(book);
  const isUnchanged = reparseMode.value === savedMode
    && (!usesLlm(reparseMode.value) || reparseProvider.value === book.llm_provider);
  if (isUnchanged) return undefined;

  if (!usesLlm(reparseMode.value)) return { parser_mode: reparseMode.value };
  return reparseProvider.value
    ? { parser_mode: reparseMode.value, llm_provider: reparseProvider.value }
    : { parser_mode: reparseMode.value };
};

const withDetail = (err: unknown): { description?: string } => {
  const detail = getApiErrorDetail(err);
  return detail ? { description: detail } : {};
};

const executeReparse = async (): Promise<void> => {
  const book = bookToReparse.value;
  if (!book) return;

  isReparsing.value = true;
  try {
    await bookService.reparseBook(book.id, buildReparseOptions(book));
    isReparseModalOpen.value = false;
    bookToReparse.value = null;
    toast.success($t("reparse.started"));
    await refreshNuxtData("books-list");
  } catch (err) {
    const status = getApiErrorStatus(err);
    if (status === 409) {
      toast.error($t("reparse.errors.already_parsing"));
      // The list is out of date: show the running job instead of the button
      isReparseModalOpen.value = false;
      await refreshNuxtData("books-list");
    } else if (status === 404) {
      // Deleted in the meantime: the list is out of date
      toast.error($t("errors.book_not_found.title"));
      isReparseModalOpen.value = false;
      await refreshNuxtData("books-list");
    } else if (status === 429) {
      // Daily parsing limit: shown as is, never retried automatically
      toast.error(getApiErrorMessage(err) || $t("reparse.errors.limit_reached"));
    } else if (status === 400) {
      toast.error($t("reparse.errors.bad_request"), withDetail(err));
    } else {
      toast.error($t("reparse.errors.generic"), withDetail(err));
    }
    console.error(err);
  } finally {
    isReparsing.value = false;
  }
};

const formatDate = (dateString: string): string => formatDateTime(dateString, locale.value);

const getLatestActionStatus = (book: BookDetailResponse): string | null => {
  if (!book.actions || book.actions.length === 0) return null;
  const sortedActions = [...book.actions].sort((a, b) => 
    new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
  );
  return sortedActions[0]?.status || null;
};

// A running or failed re-parse must be visible even if the book already has exports
const isShownAsCompleted = (book: BookDetailResponse): boolean => {
  const latestStatus = getLatestActionStatus(book);
  const isParsingUnfinished = !!latestStatus && latestStatus !== "completed"
    && getLatestParsingAction(book)?.status === latestStatus;
  return book.complete_books?.length > 0 && !isParsingUnfinished;
};

const isStatusInProgress = (book: BookDetailResponse): boolean => {
  const latestStatus = getLatestActionStatus(book);
  return (latestStatus === "pending" || latestStatus === "processing")
    && !isShownAsCompleted(book);
};

const getStatusLabel = (book: BookDetailResponse): string => {
  if (isShownAsCompleted(book)) return $t("status_list.completed");

  const latestStatus = getLatestActionStatus(book);

  const statuses: Record<string, string> = {
    new: $t("status_list.new"),
    pending: $t("status_list.pending"),
    processing: $t("status_list.processing"),
    completed: $t("status_list.completed"),
    failed: $t("status_list.failed")
  };
  
  return latestStatus ? (statuses[latestStatus] || $t("status_list.pending")) : $t("status_list.pending");
};

const getStatusClass = (book: BookDetailResponse): string => {
  // Same rule as the label: a book shown as "Done" is always green
  const latestStatus = isShownAsCompleted(book) ? "completed" : getLatestActionStatus(book);
  if (latestStatus === "processing") {
    return "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:border-blue-800";
  } else if (latestStatus === "failed") {
    return "bg-red-50 text-red-700 border-red-200 dark:bg-red-900/30 dark:border-red-800";
  } else if (latestStatus === "completed") {
    return "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:border-emerald-800";
  }
  return "bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-800";
};

const isBookCompleted = (book: BookDetailResponse): boolean => {
  if (book.complete_books && book.complete_books.length > 0) return true;
  return getLatestActionStatus(book) === "completed";
};

const canOpenBook = (book: BookDetailResponse): boolean => !isBookExpired(book) && isBookCompleted(book);

const navigateToBook = (book: BookDetailResponse): void => {
  if (canOpenBook(book)) {
    navigateTo(localePath(`/book/model/${book.id}`));
  }
};

const openDownloadPopup = (book: BookDetailResponse): void => {
  isOpenDownloadPopup.value = true;
  selectedBook.value = book;
};
</script>