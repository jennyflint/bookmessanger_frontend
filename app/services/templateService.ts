import type { TemplateList } from '@/types/template'
import type {
  CustomTemplateDetails,
  CustomTemplateLimits,
  CustomTemplatePayload,
  CustomTemplateResponse,
  TemplateGenerationPayload,
  TemplateGenerationStarted,
  TemplateGenerationState,
  TemplateLlmOptions
} from '@/types/templateBuilder'

export const useTemplateService = (): {
  getTemplateList: () => Promise<TemplateList[]>,
  getTemplateByValue: (value: string) => Promise<string | null>,
  createCustomTemplate: (payload: CustomTemplatePayload) => Promise<CustomTemplateResponse>,
  getCustomTemplate: (id: number) => Promise<CustomTemplateDetails>,
  updateCustomTemplate: (id: number, payload: CustomTemplatePayload) => Promise<CustomTemplateResponse>,
  deleteCustomTemplate: (id: number) => Promise<void>,
  getCustomTemplateLimits: () => Promise<CustomTemplateLimits>,
  getLlmOptions: () => Promise<TemplateLlmOptions>,
  generateTemplate: (payload: TemplateGenerationPayload) => Promise<TemplateGenerationStarted>,
  getTemplateGeneration: (requestId: string) => Promise<TemplateGenerationState>
} => {
  const api = useApi()

  const getTemplateList = async (): Promise<TemplateList[]> => {
    const response = await api.get<TemplateList[]>(
      `/template/list`
    );
    return response || [];
  }

  const getTemplateByValue = async (value: string): Promise<string | null> => {
    const response = await api.get<string>(
      `/template/code/${encodeURIComponent(value)}`
    );
    return response || null;
  }

  /** Saves a template made in the constructor; the backend generates its HTML from the config */
  const createCustomTemplate = (payload: CustomTemplatePayload): Promise<CustomTemplateResponse> => {
    return api.post<CustomTemplateResponse>('/template/custom', { ...payload })
  }

  /** A saved template with its constructor config, to open it for editing */
  const getCustomTemplate = (id: number): Promise<CustomTemplateDetails> => {
    return api.get<CustomTemplateDetails>(`/template/custom/${id}`)
  }

  const updateCustomTemplate = (id: number, payload: CustomTemplatePayload): Promise<CustomTemplateResponse> => {
    return api.put<CustomTemplateResponse>(`/template/custom/${id}`, { ...payload })
  }

  const deleteCustomTemplate = async (id: number): Promise<void> => {
    await api.delete<unknown>(`/template/custom/${id}`)
  }

  const getCustomTemplateLimits = (): Promise<CustomTemplateLimits> => {
    return api.get<CustomTemplateLimits>('/template/custom/limits')
  }

  /** Providers, daily limit and prompt length for generating a template with an LLM */
  const getLlmOptions = (): Promise<TemplateLlmOptions> => {
    return api.get<TemplateLlmOptions>('/template/llm/options')
  }

  /** Starts a generation; the result arrives on the notification socket (or via getTemplateGeneration) */
  const generateTemplate = (payload: TemplateGenerationPayload): Promise<TemplateGenerationStarted> => {
    return api.post<TemplateGenerationStarted>('/template/llm/generate', { ...payload })
  }

  /** Latest state of a generation, for when the socket events were missed */
  const getTemplateGeneration = (requestId: string): Promise<TemplateGenerationState> => {
    return api.get<TemplateGenerationState>(`/template/llm/generate/${encodeURIComponent(requestId)}`)
  }

  return {
    getTemplateList,
    getTemplateByValue,
    createCustomTemplate,
    getCustomTemplate,
    updateCustomTemplate,
    deleteCustomTemplate,
    getCustomTemplateLimits,
    getLlmOptions,
    generateTemplate,
    getTemplateGeneration,
  }
}
