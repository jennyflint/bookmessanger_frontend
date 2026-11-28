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
  
  const isLoading = ref<boolean>(false)
  const error = ref<string | null>(null)

  const fetchTemplates = async (): Promise<void> => {
    isLoading.value = true
    error.value = null
    try {
      templates.value = await templateService.getTemplateList()
    } catch (err: unknown) {
      if (err instanceof Error) {
        error.value = err.message || 'Cannot fetch template list'
      } else {
        error.value = 'Cannot fetch template list'
      }
      console.error(err)
    } finally {
      isLoading.value = false
    }
  }

  /** The template of the last fetchTemplateByValue, so the preview can retry it */
  const currentTemplateValue = ref<string | null>(null)
  /** The last requested template does not exist (404), e.g. a deleted custom-{id} */
  const isTemplateNotFound = ref(false)

  const fetchTemplateByValue = async (value: string): Promise<void> => {
    isLoading.value = true
    error.value = null
    isTemplateNotFound.value = false
    currentTemplateValue.value = value
    try {
      currentTemplateCode.value = await templateService.getTemplateByValue(value)
    } catch (err: unknown) {
      currentTemplateCode.value = null
      isTemplateNotFound.value = getApiErrorStatus(err) === 404
      if (err instanceof Error) {
        error.value = err.message || `Cannot fetch template: ${value}`
      } else {
        error.value = `Cannot fetch template: ${value}`
      }
      console.error(err)
    } finally {
      isLoading.value = false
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
    isSaving,
    error,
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