import { useState } from 'react'
import AccuracyCard from '../components/AccuracyCard'
import CycleCalendar from '../components/CycleCalendar'
import FlowLog from '../components/FlowLog'
import PeriodAdvice from '../components/PeriodAdvice'
import { Button, Card, Field, LoadState, Notice, Page, Why } from '../components/ui'
import { useLoad } from '../hooks/useLoad'
import { addPeriod, deletePeriod, getFlow, getPeriods, getRecommendations, updatePeriod } from '../services/api'
import { formatDate, getToday } from '../utils/date'

const EMPTY_FORM = { id: null, startDate: '', endDate: '' }

function PeriodsPage() {
  const periods = useLoad(getPeriods)
  const results = useLoad(getRecommendations)
  const flow = useLoad(getFlow)
  const [form, setForm] = useState(EMPTY_FORM)
  const [isBusy, setIsBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const handleChange = ({ target }) => setForm((current) => ({ ...current, [target.name]: target.value }))

  function reloadAll() {
    periods.reload()
    results.reload()
    flow.reload()
  }

  async function run(action, doneMessage) {
    setIsBusy(true)
    setError('')
    setMessage('')
    try {
      await action()
      setForm(EMPTY_FORM)
      setMessage(doneMessage)
      reloadAll()
    } catch (actionError) {
      setError(actionError.message)
    } finally {
      setIsBusy(false)
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    const period = { startDate: form.startDate, endDate: form.endDate || null }
    run(() => (form.id ? updatePeriod(form.id, period) : addPeriod(period)), 'Saved.')
  }

  function handleDelete(period) {
    if (window.confirm(`Delete the period that started on ${formatDate(period.startDate)}?`)) {
      run(() => deletePeriod(period.id), 'Deleted.')
    }
  }

  const prediction = results.data?.prediction
  const loadError = periods.error || results.error || flow.error

  return (
    <Page
      title="Log your periods"
      intro="Add the first day, and the last day when it ends. You can add past periods too: more history means better estimates."
    >

      <Card title={form.id ? 'Edit period' : 'Add a period'}>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="First day" type="date" name="startDate" value={form.startDate} onChange={handleChange} max={getToday()} required />
            <Field
              label="Last day (optional)" type="date" name="endDate" value={form.endDate} onChange={handleChange}
              min={form.startDate} max={getToday()} hint="Leave empty if it is still going on or you do not remember."
            />
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            <Button type="submit" disabled={isBusy}>{isBusy ? 'Saving...' : 'Save period'}</Button>
            {form.id ? <Button variant="secondary" onClick={() => setForm(EMPTY_FORM)}>Cancel</Button> : null}
          </div>
        </form>
      </Card>

      {error ? <Notice>{error}</Notice> : null}
      {message ? <Notice tone="good">{message}</Notice> : null}
      <LoadState isLoading={periods.isLoading} error={loadError} onRetry={reloadAll} />
      {results.data ? <PeriodAdvice advice={results.data.periodAdvice} /> : null}
      {flow.data ? <FlowLog data={flow.data} onSaved={reloadAll} /> : null}

      {prediction ? <CycleCalendar key={periods.data?.map((period) => period.startDate + period.endDate).join()} today={results.data.today} /> : null}

      <div className="grid gap-x-10 gap-y-9 lg:grid-cols-2">
        {prediction ? (
          <Card eyebrow="Next period (estimate)" title={formatDate(prediction.date)}>
            <p className="text-muted">
              Likely between {formatDate(prediction.earliest)} and {formatDate(prediction.latest)}.
            </p>
            {prediction.roughNote ? <p className="mt-2 text-sm font-medium text-accent">{prediction.roughNote}</p> : null}
            <Why>{prediction.reason}</Why>
          </Card>
        ) : null}
        {results.data ? <AccuracyCard accuracy={results.data.accuracy} /> : null}
      </div>

      {periods.data ? (
        <Card title={`Your periods (${periods.data.length})`}>
          {periods.data.length === 0 ? <p className="text-sm text-muted">Nothing logged yet.</p> : null}
          <ul className="divide-y divide-line">
            {[...periods.data].reverse().map((period) => (
              <li key={period.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <span className="text-sm text-fg">
                  {formatDate(period.startDate)}{period.endDate ? ` to ${formatDate(period.endDate)}` : ', last day not added'}
                </span>
                <span className="flex gap-2">
                  <Button
                    variant="secondary" className="!px-3 !py-1.5" aria-label={`Edit period of ${formatDate(period.startDate)}`}
                    onClick={() => { setForm({ id: period.id, startDate: period.startDate, endDate: period.endDate || '' }); window.scrollTo({ top: 0 }) }}
                  >
                    Edit
                  </Button>
                  <Button
                    variant="danger" className="!px-3 !py-1.5" aria-label={`Delete period of ${formatDate(period.startDate)}`}
                    disabled={isBusy} onClick={() => handleDelete(period)}
                  >
                    Delete
                  </Button>
                </span>
              </li>
            ))}
          </ul>
        </Card>
      ) : null}
    </Page>
  )
}

export default PeriodsPage
