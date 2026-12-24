import { useState } from 'react'
import { saveFlow } from '../services/api'
import { formatDate, formatShortDate } from '../utils/date'
import { FLOW_OPTIONS } from '../utils/options'
import NewPeriodQuestion from './NewPeriodQuestion'
import { Card, Notice } from './ui'

function FlowButtons({ date, value, disabled, onPick }) {
  return (
    <div role="group" aria-label={`Flow on ${formatDate(date)}`} className="flex gap-1 sm:gap-1.5">
      {FLOW_OPTIONS.map((option) => (
        <button
          key={option.value} type="button" title={option.description} disabled={disabled} aria-pressed={value === option.value}
          onClick={() => onPick(date, option.value)}
          className={`flex-1 border px-1 py-2 text-[0.8125rem] sm:flex-none sm:px-2.5 sm:py-1.5 sm:text-sm ${value === option.value ? 'border-brick-dark bg-brick-dark text-paper' : 'border-muted hover:border-fg'}`}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}

// Today's flow first, then every day of a chosen period. Each tap is saved at once.
function FlowLog({ data, onSaved }) {
  const [chosenId, setChosenId] = useState(null)
  const [isBusy, setIsBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [newPeriodDate, setNewPeriodDate] = useState(null)
  const period = data.periods.find((item) => item.id === chosenId) || data.periods[0]

  async function run(action) {
    setIsBusy(true)
    setError('')
    setMessage('')
    setNewPeriodDate(null)
    try {
      await action()
      onSaved()
    } catch (saveError) {
      setError(saveError.message)
    } finally {
      setIsBusy(false)
    }
  }

  const pick = (date, flow) =>
    run(async () => {
      const result = await saveFlow({ logDate: date, flow })
      if (result.askNewPeriod) setNewPeriodDate(date)
      setMessage(result.message || `Saved for ${formatShortDate(date)}.`)
    })

  return (
    <Card title="Daily flow log">
      <p className="mb-2 text-sm font-medium text-fg">Today, {formatDate(data.today)}</p>
      <FlowButtons date={data.today} value={data.flowByDate[data.today]} disabled={isBusy} onPick={pick} />

      {newPeriodDate ? (
        <div className="mt-3">
          <NewPeriodQuestion
            key={newPeriodDate} date={newPeriodDate} onClose={() => setNewPeriodDate(null)}
            onSaved={() => { setNewPeriodDate(null); setMessage('New period saved.'); onSaved() }}
          />
        </div>
      ) : null}
      {message ? <p role="status" className="mt-2 text-sm text-fg">{message}</p> : null}
      {error ? <div className="mt-3"><Notice>{error}</Notice></div> : null}

      {period ? (
        <div className="mt-5 border-t border-line pt-4">
          <label className="text-sm font-medium text-fg">
            Flow by day for{' '}
            <select value={period.id} onChange={(event) => setChosenId(event.target.value)} className="ml-1 border border-line px-2 py-1.5">
              {data.periods.map((item) => <option key={item.id} value={item.id}>{formatDate(item.startDate)}</option>)}
            </select>
          </label>
          <p className="mt-2 text-sm text-muted">
            {period.length ? `Length: ${period.length} days${period.endFromFlow ? ' (worked out from your daily flow)' : ''}.` : 'Length: not known yet. Tap None on the first day without bleeding, or add the last day.'}{' '}
            {period.heaviestDays.length ? `Heaviest: day ${period.heaviestDays.join(', ')}.` : 'Log the flow to see your heaviest day.'}
          </p>
          <ul className="mt-3 space-y-2">
            {period.days.map((day) => (
              <li key={day.date} className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-4">
                <span className="w-32 shrink-0 text-sm text-fg">Day {day.periodDay} · {formatShortDate(day.date)}</span>
                <FlowButtons date={day.date} value={day.flow} disabled={isBusy} onPick={pick} />
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <details className="mt-4 text-sm text-muted">
        <summary className="cursor-pointer font-medium text-accent">What do these words mean?</summary>
        <ul className="mt-2 space-y-1">
          {FLOW_OPTIONS.map((option) => <li key={option.value}><strong>{option.label}:</strong> {option.description}</li>)}
        </ul>
      </details>
    </Card>
  )
}

export default FlowLog
