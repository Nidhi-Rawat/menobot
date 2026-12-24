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
    <div className="max-w-md">
      <div className="mb-2 flex items-center justify-between gap-2">
        <Button variant="secondary" className="!px-3 !py-1.5" aria-label="Previous month" disabled={month <= min.slice(0, 7)} onClick={() => setMonth(shiftMonth(month, -1))}>←</Button>
        <p className="text-fg" aria-live="polite">{formatMonth(month)}</p>
        <Button variant="secondary" className="!px-3 !py-1.5" aria-label="Next month" disabled={month >= max.slice(0, 7)} onClick={() => setMonth(shiftMonth(month, 1))}>→</Button>
      </div>
      <div className="grid grid-cols-7 gap-1">
        {WEEKDAYS.map((name) => <span key={name} className="py-1 text-center text-xs text-muted">{name}</span>)}
        {Array.from({ length: blanks }, (_, index) => <span key={index} />)}
        {days.map((date) => {
          const isEdge = date === startDate || date === endDate
          const isInside = endDate && date > startDate && date < endDate
          return (
            <button
              key={date} type="button" disabled={date < min || date > max} aria-label={formatDate(date)} aria-pressed={Boolean(isEdge || isInside)}
              onClick={() => handlePick(date)}
              className={[
                'h-10  text-sm disabled:text-[#a9b1a9]',
                isEdge ? 'bg-brick-dark text-paper' : isInside ? 'bg-[#f0cdbd]' : 'enabled:hover:bg-edge',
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
