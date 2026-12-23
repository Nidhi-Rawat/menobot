// Dates from the backend are "YYYY-MM-DD" text.
const toIso = (year, month, day) => [year, String(month).padStart(2, '0'), String(day).padStart(2, '0')].join('-')

// Today in the user's own time zone.
export function getToday() {
  const now = new Date()
  return toIso(now.getFullYear(), now.getMonth() + 1, now.getDate())
}

function format(iso, options) {
  if (!iso) return '--'
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { timeZone: 'UTC', ...options })
}

export const formatDate = (iso) => format(iso, { day: 'numeric', month: 'long', year: 'numeric' })
export const formatShortDate = (iso) => format(iso, { day: 'numeric', month: 'short' })
export const formatMonth = (month) => format(`${month}-01`, { month: 'long', year: 'numeric' })

// "2026-01" + 1 -> "2026-02"
export function shiftMonth(month, amount) {
  const [year, number] = month.split('-').map(Number)
  return new Date(Date.UTC(year, number - 1 + amount, 1)).toISOString().slice(0, 7)
}
