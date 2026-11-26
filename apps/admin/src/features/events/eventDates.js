// <input type="datetime-local"> works in the browser's local time with no zone ('YYYY-MM-DDTHH:mm').
// The API stores full timestamps, so convert at the edges.

const pad = (n) => String(n).padStart(2, '0')

// ISO timestamp from the API -> value for a datetime-local input, in local time.
export function toLocalInput(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

// datetime-local value -> ISO timestamp for the API, or null when empty.
export function fromLocalInput(value) {
  return value ? new Date(value).toISOString() : null
}

// For tables, e.g. '01/12/2026, 20:00'.
export function formatDateTime(iso) {
  if (!iso) return ''
  return new Intl.DateTimeFormat('he-IL', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(iso))
}
