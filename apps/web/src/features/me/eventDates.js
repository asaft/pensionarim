// <input type="datetime-local"> works in the browser's local time with no zone ('YYYY-MM-DDTHH:mm').
// The API stores full timestamps, so convert at the edges.

// datetime-local value -> ISO timestamp for the API, or null when empty.
export function fromLocalInput(value) {
  return value ? new Date(value).toISOString() : null
}

// e.g. 'יום חמישי, 10 בדצמבר 2026 בשעה 09:00'.
export function formatEventDate(iso) {
  if (!iso) return ''
  return new Intl.DateTimeFormat('he-IL', { dateStyle: 'full', timeStyle: 'short' }).format(new Date(iso))
}
