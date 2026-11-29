/** The same limits the backend validates */
export const BUG_REPORT_MIN_LENGTH = 10
export const BUG_REPORT_MAX_LENGTH = 2000
export const BUG_REPORT_MAX_LINKS = 5
export const BUG_REPORT_MAX_LINK_LENGTH = 2048

/** Only absolute http(s) links: anything else (`javascript:`, `data:`, plain text) is refused */
export const isHttpUrl = (value: string): boolean => {
  if (!/^https?:\/\//i.test(value) || /\s/.test(value)) return false
  try {
    return Boolean(new URL(value).hostname)
  } catch {
    return false
  }
}
