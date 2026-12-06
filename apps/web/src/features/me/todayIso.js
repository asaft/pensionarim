// Today's local date as YYYY-MM-DD, for <input type="date" min>.
export function todayIso(now = new Date()) {
  const pad = (n) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

// '2026-12-31' -> '31.12.2026'. Parsed by hand so the time zone can't shift the day.
export function formatDateOnly(value) {
  if (!value) return ''
  const [y, m, d] = value.split('-')
  return `${d}.${m}.${y}`
}
