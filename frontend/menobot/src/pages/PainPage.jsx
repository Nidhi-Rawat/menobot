import { useState } from 'react'
import ChoiceCards from '../components/ChoiceCards'
import NewPeriodQuestion from '../components/NewPeriodQuestion'
import { Badge, Button, ButtonLink, Card, Field, LoadState, Notice, PageHeader, Why } from '../components/ui'
import { useLoad } from '../hooks/useLoad'
import { getFlow, getSymptoms, saveSymptoms } from '../services/api'
import { formatDate, getToday } from '../utils/date'
import { FLOW_OPTIONS } from '../utils/options'

const SLIDERS = [
  { name: 'cramps', label: 'Cramps' },
  { name: 'mood', label: 'Mood trouble' },
  { name: 'fatigue', label: 'Tiredness' },
]
// Flow has no default: "None" would wrongly say that the bleeding stopped.
const DEFAULTS = { cramps: 1, mood: 1, fatigue: 1, flow: null }
const TONES = { mild: 'green', moderate: 'amber', severe: 'rose' }

function PainPage() {
  const symptoms = useLoad(getSymptoms)
  const flow = useLoad(getFlow)
  const entries = symptoms.data
  const isReady = entries && flow.data && !symptoms.isRefreshing && !flow.isRefreshing
  const [logDate, setLogDate] = useState(getToday())
  const [changes, setChanges] = useState({})
  const [isBusy, setIsBusy] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(null)

  const reload = () => {
    symptoms.reload()
    flow.reload()
  }

  // Start from the entry already saved for this date, so saving again never wipes it.
  const existing = entries?.find((entry) => entry.logDate === logDate)
  // Flow uses the same words as the daily flow log, and is saved in the same place.
  const savedScores = { ...existing, flow: flow.data?.flowByDate[logDate] }
  const scores = Object.fromEntries(
    Object.keys(DEFAULTS).map((name) => [name, changes[name] ?? savedScores[name] ?? DEFAULTS[name]]),
  )

  async function handleSubmit(event) {
    event.preventDefault()
    setIsBusy(true)
    setError('')
    setSaved(null)
    try {
      setSaved(await saveSymptoms({ logDate, ...scores }))
      setChanges({})
      reload()
    } catch (saveError) {
      setError(saveError.message)
    } finally {
      setIsBusy(false)
    }
  }

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-4">
      <PageHeader eyebrow="Pain log" title="How do you feel?">
        Move each slider: 1 is minimal and 5 is severe. There is one entry per day, so saving the same day again updates it.
      </PageHeader>

      <Card>
        <form onSubmit={handleSubmit}>
          <Field
            label="Date" type="date" name="logDate" value={logDate} max={getToday()} required className="sm:max-w-xs"
            onChange={(event) => { setLogDate(event.target.value); setChanges({}); setSaved(null) }}
            hint={existing ? 'You already logged this day. Saving will update it.' : undefined}
          />
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {SLIDERS.map(({ name, label }) => (
              <div key={name} className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                <div className="flex items-center justify-between">
                  <label htmlFor={name} className="text-sm font-medium text-slate-700">{label}</label>
                  <span className="text-sm font-semibold text-slate-900">{scores[name]}/5</span>
                </div>
                <input
                  id={name} name={name} type="range" min="1" max="5" step="1" value={scores[name]}
                  onChange={(event) => setChanges((current) => ({ ...current, [name]: Number(event.target.value) }))}
                  className="mt-3 w-full accent-rose-600"
                />
                <div className="flex justify-between text-xs text-slate-500"><span>1 minimal</span><span>5 severe</span></div>
              </div>
            ))}
          </div>
          <div className="mt-4">
            <p className="mb-2 text-sm font-medium text-slate-700">Bleeding (flow) on this day</p>
            <ChoiceCards name="flow" legend="Flow" options={FLOW_OPTIONS} value={scores.flow} onChange={(flow) => setChanges((current) => ({ ...current, flow }))} />
          </div>
          {scores.flow === null ? <p className="mt-3 text-sm text-slate-600">Choose the bleeding on this day to save.</p> : null}
          <Button type="submit" className="mt-4" disabled={isBusy || !isReady || scores.flow === null}>{isBusy ? 'Saving...' : 'Save entry'}</Button>
        </form>
      </Card>

      <LoadState isLoading={symptoms.isLoading || flow.isLoading} error={symptoms.error || flow.error} onRetry={reload} />
      {error ? <Notice>{error}</Notice> : null}

      {saved ? (
        <Card
          eyebrow={`Saved for ${formatDate(saved.logDate)}`} title={`Pain score ${saved.pain.score}/10`}
          badge={<Badge tone={TONES[saved.pain.category]}>{saved.pain.category}</Badge>}
        >
          <p className="mt-1 text-xs text-slate-500">{saved.pain.note}</p>
          <Why>{saved.pain.reason}</Why>
          {saved.message ? <p className="mt-2 text-sm text-emerald-800">{saved.message}</p> : null}
          {saved.askNewPeriod ? (
            <div className="mt-3">
              <NewPeriodQuestion
                date={saved.logDate} onClose={() => setSaved({ ...saved, askNewPeriod: false })}
                onSaved={() => setSaved({ ...saved, askNewPeriod: false, message: 'New period saved.' })}
              />
            </div>
          ) : null}
          <ButtonLink to="/care" className="mt-4">See what may help</ButtonLink>
        </Card>
      ) : null}
    </div>
  )
}

export default PainPage
