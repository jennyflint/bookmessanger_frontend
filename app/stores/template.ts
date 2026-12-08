import type { TemplateList } from '@/types/template'
import type {
  CustomTemplateDetails,
  CustomTemplateLimits,
  CustomTemplatePayload,
  CustomTemplateResponse
} from '@/types/templateBuilder'

export const useTemplateStore = defineStore('template', () => {
  const templateService = useTemplateService()

  const templates = ref<TemplateList[]>([])
  const currentTemplateCode = ref<string | null>(null)
  
  // The list and the template code load independently: one finishing must not hide
  // the loader of the other, nor overwrite its error
  const isListLoading = ref<boolean>(false)
  const listError = ref<string | null>(null)
  const isCodeLoading = ref<boolean>(false)
  const codeError = ref<string | null>(null)
  const isLoading = computed<boolean>(() => isListLoading.value || isCodeLoading.value)

  /** Only the newest request may write its answer: an older, slower one is dropped */
  let listRequest = 0
  let codeRequest = 0

  const fetchTemplates = async (): Promise<void> => {
    const request = ++listRequest
    isListLoading.value = true
    listError.value = null
    try {
      const list = await templateService.getTemplateList()
      if (request === listRequest) templates.value = list
    } catch (err: unknown) {
      if (request === listRequest) {
        listError.value = (err instanceof Error && err.message) || 'Cannot fetch template list'
      }
      console.error(err)
    } finally {
      if (request === listRequest) isListLoading.value = false
    }
  }

  /** The template of the last fetchTemplateByValue, so the preview can retry it */
  const currentTemplateValue = ref<string | null>(null)
  /** The last requested template does not exist (404), e.g. a deleted custom-{id} */
  const isTemplateNotFound = ref(false)

  /**
   * Loads the code of a template. Resolves to false when a newer request (or a clear)
   * has replaced this one in the meantime: its answer was dropped.
   */
  const fetchTemplateByValue = async (value: string): Promise<boolean> => {
    const request = ++codeRequest
    isCodeLoading.value = true
    codeError.value = null
    isTemplateNotFound.value = false
    currentTemplateValue.value = value
    try {
      const code = await templateService.getTemplateByValue(value)
      if (request !== codeRequest) return false
      currentTemplateCode.value = code
      return true
    } catch (err: unknown) {
      console.error(err)
      if (request !== codeRequest) return false
      currentTemplateCode.value = null
      isTemplateNotFound.value = getApiErrorStatus(err) === 404
      codeError.value = (err instanceof Error && err.message) || `Cannot fetch template: ${value}`
      return true
    } finally {
      if (request === codeRequest) isCodeLoading.value = false
    }
  }
  const isSaving = ref<boolean>(false)

  /** Sends a constructor template to the backend and refreshes the list, so it can be chosen at once */
  const saveCustomTemplate = async (payload: CustomTemplatePayload): Promise<CustomTemplateResponse> => {
    isSaving.value = true
    try {
      const created = await templateService.createCustomTemplate(payload)
      await Promise.all([fetchTemplates(), fetchLimits()])
      return created
    } finally {
      isSaving.value = false
    }
  }

  /** Templates made in the constructor, newest first as the backend sends them */
  const customTemplates = computed(() => templates.value.filter(template => template.is_custom))
  const standardTemplates = computed(() => templates.value.filter(template => !template.is_custom))

  /** Null until loaded, or when the request failed: the UI then leaves the limit to the backend */
  const limits = ref<CustomTemplateLimits | null>(null)
  const isLimitReached = computed(() => limits.value !== null && limits.value.used >= limits.value.max)

  const fetchLimits = async (): Promise<void> => {
    try {
      limits.value = await templateService.getCustomTemplateLimits()
    } catch (err: unknown) {
      limits.value = null
      console.error(err)
    }
  }

  const fetchCustomTemplate = (id: number): Promise<CustomTemplateDetails> => {
    return templateService.getCustomTemplate(id)
  }

  const updateCustomTemplate = async (id: number, payload: CustomTemplatePayload): Promise<CustomTemplateResponse> => {
    isSaving.value = true
    try {
      const updated = await templateService.updateCustomTemplate(id, payload)
      await fetchTemplates()
      return updated
    } finally {
      isSaving.value = false
    }
  }

  const deleteCustomTemplate = async (id: number): Promise<void> => {
    await templateService.deleteCustomTemplate(id)
    await Promise.all([fetchTemplates(), fetchLimits()])
  }

  const clearCurrentTemplate = (): void => {
    // A request still on its way must not bring the template back
    codeRequest += 1
    isCodeLoading.value = false
    codeError.value = null
    currentTemplateCode.value = null
    currentTemplateValue.value = null
    isTemplateNotFound.value = false
  }

  return {
    templates,
    currentTemplateCode,
    currentTemplateValue,
    isTemplateNotFound,
    isLoading,
    isListLoading,
    isCodeLoading,
    isSaving,
    listError,
    codeError,
    customTemplates,
    standardTemplates,
    limits,
    isLimitReached,
    
    fetchTemplates,
    fetchTemplateByValue,
    saveCustomTemplate,
    fetchCustomTemplate,
    updateCustomTemplate,
    deleteCustomTemplate,
    fetchLimits,
    clearCurrentTemplate
  }
})