/** App locale code -> BCP 47 tag for Intl ("ua" is the app code of Ukrainian) */
const INTL_LOCALES: Record<string, string> = {
  en: 'en-GB',
  ua: 'uk-UA',
}

/** Creating a formatter is slow compared to using it, and the lists format a date per row */
const formatters = new Map<string, Intl.DateTimeFormat>()

const getFormatter = (locale: string): Intl.DateTimeFormat => {
  let formatter = formatters.get(locale)
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(INTL_LOCALES[locale] ?? locale, {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
    formatters.set(locale, formatter)
  }
  return formatter
}

/** "08.12.2026, 14:30" in the language of the interface; '' for an empty or invalid date */
export const formatDateTime = (value: string | null | undefined, locale: string): string => {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return getFormatter(locale).format(date)
}
