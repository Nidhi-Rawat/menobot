import { useState } from 'react'
import { formatDate, formatMonth, getMonthDays, shiftMonth } from '../utils/date'
import { Button } from './ui'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

// Tap the first day, then the last day. Tapping again starts over.
function RangeCalendar({ startDate, endDate, onChange, min = '2000-01-01', max }) {
  const [month, setMonth] = useState((startDate || max).slice(0, 7))
  const { blanks, days } = getMonthDays(month)

  function handlePick(date) {
    if (startDate && !endDate && date >= startDate) onChange({ startDate, endDate: date })
    else onChange({ startDate: date, endDate: '' })
  }

  return (
    <div className="max-w-md rounded-xl border border-slate-200 bg-white p-3">
      <div className="mb-2 flex items-center justify-between gap-2">
        <Button variant="secondary" className="!px-3 !py-2" aria-label="Previous month" disabled={month <= min.slice(0, 7)} onClick={() => setMonth(shiftMonth(month, -1))}>←</Button>
        <p className="font-semibold text-slate-900" aria-live="polite">{formatMonth(month)}</p>
        <Button variant="secondary" className="!px-3 !py-2" aria-label="Next month" disabled={month >= max.slice(0, 7)} onClick={() => setMonth(shiftMonth(month, 1))}>→</Button>
      </div>
      <div className="grid grid-cols-7 gap-1">
        {WEEKDAYS.map((name) => <span key={name} className="py-1 text-center text-xs text-slate-500">{name}</span>)}
        {Array.from({ length: blanks }, (_, index) => <span key={index} />)}
        {days.map((date) => {
          const isEdge = date === startDate || date === endDate
          const isInside = endDate && date > startDate && date < endDate
          return (
            <button
              key={date} type="button" disabled={date < min || date > max} aria-label={formatDate(date)} aria-pressed={Boolean(isEdge || isInside)}
              onClick={() => handlePick(date)}
              className={[
                'h-10 rounded-lg text-sm disabled:text-slate-300',
                isEdge ? 'bg-rose-600 font-semibold text-white' : isInside ? 'bg-rose-100 text-rose-900' : 'text-slate-800 enabled:hover:bg-rose-50',
              ].join(' ')}
            >
              {Number(date.slice(8))}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default RangeCalendar
