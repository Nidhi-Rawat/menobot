import { useState } from 'react'
import { useLoad } from '../hooks/useLoad'
import { getCalendar } from '../services/api'
import { formatDate, formatMonth, shiftMonth } from '../utils/date'
import { Button, LoadState } from './ui'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const TONES = {
  menstrual: { label: 'Menstrual', cell: 'bg-rose-100', dot: 'bg-rose-500' },
  follicular: { label: 'Follicular', cell: 'bg-emerald-50', dot: 'bg-emerald-500' },
  ovulation: { label: 'Ovulation', cell: 'bg-amber-100', dot: 'bg-amber-500' },
  luteal: { label: 'Luteal', cell: 'bg-sky-50', dot: 'bg-sky-500' },
}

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
    <section className="min-w-0 rounded-xl border border-white/70 bg-white/80 p-3 shadow-md shadow-rose-100/30 sm:p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-semibold tracking-[-0.03em] text-slate-900">{formatMonth(month)}</h2>
        <div className="flex gap-2">
          <Button variant="secondary" className="!px-3 !py-2" onClick={() => setMonth(shiftMonth(month, -1))}>Previous</Button>
          <Button variant="secondary" className="!px-3 !py-2" onClick={() => setMonth(shiftMonth(month, 1))}>Next</Button>
        </div>
      </div>

      <LoadState isLoading={isLoading} error={error} onRetry={reload} />

      {data ? (
        <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
          {WEEKDAYS.map((name) => (
            <div key={name} className="py-1 text-center text-xs font-medium text-slate-500">{name}</div>
          ))}
          {data.days.map((day) => {
            const tone = TONES[day.phase]
            return (
              <div
                key={day.date}
                role="img"
                title={describe(day)}
                aria-label={describe(day)}
                className={[
                  'h-12 rounded-lg border p-1.5 sm:h-16 sm:p-2 leading-none sm:leading-normal',
                  tone?.cell || 'bg-white',
                  day.isPredictedStart ? 'border-2 border-dashed border-rose-500' : 'border-slate-200',
                  day.date === today ? 'ring-2 ring-slate-800' : '',
                  day.date.slice(0, 7) === month ? '' : 'opacity-40',
                ].join(' ')}
              >
                <div className="flex items-start justify-between">
                  <span className="text-sm font-semibold text-slate-900">{Number(day.date.slice(8))}</span>
                  {tone ? <span className={`mt-1 h-2 w-2 rounded-full ${tone.dot}`} /> : null}
                </div>
                <span className="text-[11px] text-slate-600 sm:hidden">{day.isPredictedStart ? 'Due' : day.label?.charAt(0)}</span>
                <span className="hidden text-[11px] text-slate-600 sm:block">{day.isPredictedStart ? 'Expected' : day.label}</span>
              </div>
            )
          })}
        </div>
      ) : null}

      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
        {Object.values(TONES).map((tone) => (
          <li key={tone.label} className="flex items-center gap-1.5">
            <span className={`h-2 w-2 rounded-full ${tone.dot}`} />{tone.label}
          </li>
        ))}
        <li>Dashed box: next period expected</li>
        <li>Future days are estimates</li>
      </ul>
    </section>
  )
}

export default CycleCalendar
