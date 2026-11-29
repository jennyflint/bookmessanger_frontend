import type { BugReportPayload, BugReportResponse } from '@/types/feedback'

export const useFeedbackService = (): {
  sendBugReport: (payload: BugReportPayload) => Promise<BugReportResponse>
} => {
  const api = useApi()

  const sendBugReport = (payload: BugReportPayload): Promise<BugReportResponse> => {
    return api.post<BugReportResponse>('/feedback/bug-report', { ...payload })
  }

  return {
    sendBugReport
  }
}
