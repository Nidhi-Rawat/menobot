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
export const formatDayMonth = (iso) => format(iso, { day: 'numeric', month: 'long' })
export const formatWeekday = (iso) => format(iso, { weekday: 'long' })
export const formatLongDay = (iso) => format(iso, { weekday: 'long', day: 'numeric', month: 'long' })
export const formatMonth = (month) => format(`${month}-01`, { month: 'long', year: 'numeric' })

// "2026-01" + 1 -> "2026-02"
export function shiftMonth(month, amount) {
  const [year, number] = month.split('-').map(Number)
  return new Date(Date.UTC(year, number - 1 + amount, 1)).toISOString().slice(0, 7)
}

// The days of a month, and how many empty cells come before the 1st (Sunday first).
export function getMonthDays(month) {
  const [year, number] = month.split('-').map(Number)
  const count = new Date(Date.UTC(year, number, 0)).getUTCDate()
  return {
    blanks: new Date(`${month}-01T00:00:00Z`).getUTCDay(),
    days: Array.from({ length: count }, (_, index) => toIso(year, number, index + 1)),
  }
}

export function shiftDay(iso, amount) {
  return new Date(Date.parse(`${iso}T00:00:00Z`) + amount * 86400000).toISOString().slice(0, 10)
}
