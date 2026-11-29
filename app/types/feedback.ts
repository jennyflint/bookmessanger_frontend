/** `POST /feedback/bug-report`: a problem reported from the Beta popup */
export interface BugReportPayload {
  /** 10..2000 characters, trimmed */
  message: string
  /** Up to 5 http(s) links to screenshots or videos, 2048 characters each */
  attachment_links: string[]
  /** Path of the page the report was sent from, with the query */
  page_path: string
  /** Interface language: "en" or "ua" */
  locale: string
}

export interface BugReportResponse {
  id: number
  /** ISO 8601 */
  created_at: string
}
