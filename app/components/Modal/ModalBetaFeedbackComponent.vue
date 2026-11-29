<template>
  <Teleport to="body">
    <Transition name="modal-fade">
      <div
        v-if="isOpen"
        class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
        @click.self="closeModal"
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="beta-feedback-title"
          class="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] flex flex-col overflow-hidden"
        >
          <div class="px-6 py-4 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center flex-shrink-0">
            <h3
              id="beta-feedback-title"
              class="text-lg font-bold text-slate-800 dark:text-slate-100"
            >
              {{ $t('beta.title') }}
            </h3>
            <button
              type="button"
              class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors disabled:opacity-50"
              :aria-label="$t('buttons.close')"
              :disabled="isSending"
              @click="closeModal"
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
                  d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <form
            class="p-6 overflow-y-auto custom-scrollbar space-y-4"
            novalidate
            @submit.prevent="submit"
          >
            <p class="text-sm text-slate-600 dark:text-slate-300">
              {{ $t('beta.description') }}
            </p>

            <div>
              <label
                for="beta-feedback-message"
                class="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1"
              >
                {{ $t('beta.message_label') }}
              </label>
              <textarea
                id="beta-feedback-message"
                ref="messageField"
                v-model="message"
                rows="5"
                :maxlength="BUG_REPORT_MAX_LENGTH"
                :placeholder="$t('beta.message_placeholder')"
                :disabled="isSending"
                :aria-invalid="Boolean(messageError)"
                class="w-full rounded-xl border bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-800 dark:text-slate-100 resize-y focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50"
                :class="messageError ? 'border-red-400' : 'border-slate-200 dark:border-slate-700'"
              />
              <div class="flex justify-between gap-3 mt-1 text-xs">
                <span class="text-red-600 dark:text-red-400">{{ messageError }}</span>
                <span class="text-slate-400 flex-shrink-0">{{ message.length }}/{{ BUG_REPORT_MAX_LENGTH }}</span>
              </div>
            </div>

            <fieldset class="space-y-2">
              <legend class="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1">
                {{ $t('beta.links_label') }}
              </legend>
              <p class="text-xs text-slate-500 dark:text-slate-400">
                {{ $t('beta.links_hint') }}
              </p>

              <div
                v-for="(link, index) in links"
                :key="link.id"
              >
                <div class="flex items-center gap-2">
                  <input
                    v-model="link.url"
                    type="url"
                    inputmode="url"
                    placeholder="https://"
                    :maxlength="BUG_REPORT_MAX_LINK_LENGTH"
                    :aria-label="$t('beta.link_number', { number: index + 1 })"
                    :aria-invalid="Boolean(link.error)"
                    :disabled="isSending"
                    class="flex-1 min-w-0 rounded-xl border bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50"
                    :class="link.error ? 'border-red-400' : 'border-slate-200 dark:border-slate-700'"
                    @input="link.error = ''"
                  >
                  <button
                    v-if="links.length > 1"
                    type="button"
                    class="p-1.5 text-slate-400 hover:text-red-500 rounded-lg transition-colors disabled:opacity-50"
                    :aria-label="$t('beta.remove_link')"
                    :disabled="isSending"
                    @click="removeLink(index)"
                  >
                    <svg
                      class="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24">
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                <p
                  v-if="link.error"
                  class="mt-1 text-xs text-red-600 dark:text-red-400"
                >
                  {{ link.error }}
                </p>
              </div>

              <button
                v-if="links.length < BUG_REPORT_MAX_LINKS"
                type="button"
                class="text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:underline disabled:opacity-50"
                :disabled="isSending"
                @click="addLink"
              >
                + {{ $t('beta.add_link') }}
              </button>
            </fieldset>

            <div class="flex gap-3 pt-2">
              <button
                type="button"
                class="flex-1 px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 rounded-xl transition-colors font-medium disabled:opacity-50"
                :disabled="isSending"
                @click="closeModal"
              >
                {{ $t('cancel') }}
              </button>
              <button
                type="submit"
                class="flex-1 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-colors font-medium disabled:opacity-50"
                :disabled="isSending || !message.trim()"
              >
                {{ isSending ? $t('beta.sending') : $t('beta.send') }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Transition>
  </Teleport>

  <ModalNotificationComponent
    v-model="isSent"
    type="success"
    :title="$t('beta.success_title')"
    :message="$t('beta.success')"
  />
</template>

<script setup lang="ts">
import { toast } from 'vue-sonner'

interface LinkField {
  id: number
  url: string
  error: string
}

const isOpen = defineModel<boolean>({ required: true })

const { t, locale } = useI18n()
const route = useRoute()
const feedbackService = useFeedbackService()

let nextLinkId = 0
const createLink = (): LinkField => ({ id: nextLinkId++, url: '', error: '' })

// The draft survives closing the popup and is cleared only after a successful send
const message = ref('')
const messageError = ref('')
const links = ref<LinkField[]>([createLink()])
const isSending = ref(false)
/** Shows the "report sent" popup that replaces the form */
const isSent = ref(false)
const messageField = ref<HTMLTextAreaElement | null>(null)

const addLink = (): void => {
  if (links.value.length < BUG_REPORT_MAX_LINKS) links.value.push(createLink())
}

const removeLink = (index: number): void => {
  links.value.splice(index, 1)
}

const closeModal = (): void => {
  if (!isSending.value) isOpen.value = false
}

const validate = (): boolean => {
  messageError.value = message.value.trim().length < BUG_REPORT_MIN_LENGTH
    ? t('beta.errors.message_too_short', { min: BUG_REPORT_MIN_LENGTH })
    : ''

  for (const link of links.value) {
    const url = link.url.trim()
    link.error = url && !isHttpUrl(url) ? t('beta.errors.invalid_link') : ''
  }

  return !messageError.value && links.value.every((link) => !link.error)
}

const resetForm = (): void => {
  message.value = ''
  messageError.value = ''
  links.value = [createLink()]
}

const submit = async (): Promise<void> => {
  if (isSending.value || !validate()) return
  isSending.value = true

  try {
    await feedbackService.sendBugReport({
      message: message.value.trim(),
      attachment_links: [...new Set(links.value.map((link) => link.url.trim()).filter(Boolean))],
      page_path: route.fullPath,
      locale: locale.value
    })
    resetForm()
    isOpen.value = false
    isSent.value = true
  } catch (error: unknown) {
    if (getApiErrorStatus(error) === 429) {
      toast.error(t('beta.errors.too_many'))
      return
    }
    const detail = getApiErrorMessage(error)
    // 404 means the endpoint is unavailable: its "Not Found" detail says nothing to the user
    const description = getApiErrorStatus(error) === 404 ? null : detail
    toast.error(t('beta.errors.send'), description ? { description } : {})
  } finally {
    isSending.value = false
  }
}

watch(messageField, (field) => field?.focus())

watch(message, () => {
  messageError.value = ''
})

const onKeydown = (event: KeyboardEvent): void => {
  if (event.key !== 'Escape') return
  isSent.value = false
  if (isOpen.value) closeModal()
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
</script>

<style scoped>
.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
  transform: scale(0.95);
}
</style>
