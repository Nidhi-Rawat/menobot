import { useState } from 'react'
import { useLoad } from '../hooks/useLoad'
import { getCalendar } from '../services/api'
import { formatDate, formatMonth, shiftMonth } from '../utils/date'
import { PHASES } from '../utils/phases'
import { Button, Card, LoadState } from './ui'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
function describe(day) {
  const parts = [formatDate(day.date)]
  if (day.phase) parts.push(`${day.label} phase, cycle day ${day.cycleDay}${day.isPredicted ? ' (estimate)' : ''}`)
  if (day.isPredictedStart) parts.push('predicted period start')
  return parts.join(', ')
}

// Only draws what the backend calculated.
function CycleCalendar({ today }) {
  const [month, setMonth] = useState(today.slice(0, 7))
  const { data, error, isLoading, reload } = useLoad(getCalendar, month)

  return (
    <Card title="Month by month">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="font-medium" aria-live="polite">{formatMonth(month)}</p>
        <div className="flex gap-2">
          <Button variant="secondary" className="!px-3 !py-1.5" onClick={() => setMonth(shiftMonth(month, -1))}>Previous</Button>
          <Button variant="secondary" className="!px-3 !py-1.5" onClick={() => setMonth(shiftMonth(month, 1))}>Next</Button>
        </div>
      </div>

      <LoadState isLoading={isLoading} error={error} onRetry={reload} />

      {data ? (
        <div className="grid grid-cols-7 gap-0.5">
          {WEEKDAYS.map((name) => (
            <div key={name} className="py-1 text-center text-xs font-medium text-muted">{name}</div>
          ))}
          {data.days.map((day) => {
            const phase = PHASES[day.phase]
            const word = day.isPredictedStart ? 'Expected' : phase?.short
            return (
              <div
                key={day.date}
                role="img"
                title={describe(day)}
                aria-label={describe(day)}
                className={[
                  'h-12 border p-1.5 leading-none sm:h-[70px] sm:p-2',
                  day.isPredictedStart ? 'border-2 border-dashed border-brick-dark' : 'border-transparent',
                  day.date === today ? 'outline-2 -outline-offset-2 outline-fg' : '',
                  day.date.slice(0, 7) === month ? '' : 'opacity-40',
                ].join(' ')}
                style={{ background: phase?.cell }}
              >
                <span className="text-sm">{Number(day.date.slice(8))}</span>
                <span className="mt-1.5 hidden text-[13px] leading-tight sm:block">{word}</span>
              </div>
            )
          })}
        </div>
      ) : null}

      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
        {Object.values(PHASES).map((phase) => (
          <li key={phase.short} className="flex items-center gap-1.5">
            <span className="h-3 w-3" style={{ background: phase.cell }} />{phase.short}
          </li>
        ))}
        <li>Dashed box: next period expected</li>
        <li>Outlined box: today</li>
        <li>Future days are estimates</li>
      </ul>
    </Card>
  )
}

export default CycleCalendar
