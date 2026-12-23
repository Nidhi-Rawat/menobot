import { useState } from 'react'
import { useAuth } from '../auth/context'
import ChoiceCards from '../components/ChoiceCards'
import FoodPicker from '../components/FoodPicker'
import RangeCalendar from '../components/RangeCalendar'
import { Button, Field, LoadState, Notice } from '../components/ui'
import { useLoad } from '../hooks/useLoad'
import { finishSetup, getPeriods } from '../services/api'
import { formatDate, getToday, shiftDay } from '../utils/date'
import { ALLERGY_OPTIONS, AVOID_OPTIONS, DIET_OPTIONS, FLOW_OPTIONS } from '../utils/options'

const PERIODS_ASKED = 3
const EMPTY = { startDate: '', endDate: '' }
const FLOW_CHOICES = [...FLOW_OPTIONS.slice(1), { value: 0, label: "I'm not sure", description: 'You can add this later' }]

const countDays = ({ startDate, endDate }) => Math.round((Date.parse(endDate) - Date.parse(startDate)) / 86400000) + 1

function SetupForm({ logged }) {
  const { user, setUser, logout } = useAuth()
  const [periods, setPeriods] = useState([]) // newest first
  const [draft, setDraft] = useState(EMPTY)
  const [step, setStep] = useState(logged.length >= PERIODS_ASKED ? 'length' : 'period')
  const [length, setLength] = useState(null) // null: use the value worked out from the dates
  const [flow, setFlow] = useState(null)
  const [diet, setDiet] = useState(user.diet)
  const [avoidFoods, setAvoidFoods] = useState(user.avoidFoods)
  const [allergies, setAllergies] = useState(user.allergies)
  const [isBusy, setIsBusy] = useState(false)
  const [error, setError] = useState('')

  // Each question asks for the period before the oldest one we know, so none can overlap.
  const known = [...periods, ...logged]
  const oldest = known.map((period) => period.startDate).sort()[0]
  const max = oldest ? shiftDay(oldest, -1) : getToday()
  const finished = known.filter((period) => period.endDate)
  const fromDates = finished.length ? Math.round(finished.reduce((sum, period) => sum + countDays(period), 0) / finished.length) : ''
  const shownLength = length ?? fromDates

  const steps = [...Array(Math.max(0, PERIODS_ASKED - logged.length)).fill('period'), 'length', 'flow', 'diet', 'avoid', 'allergies']
  const position = step === 'period' ? periods.length : steps.indexOf(step)

  const periodQuestions = steps.filter((name) => name === 'period').length

  function goBack() {
    const target = steps[position - 1]
    // Going back to a period that was answered puts its dates on the calendar again.
    if (target === 'period' && (step === 'period' || periods.length === periodQuestions)) {
      setDraft(periods.at(-1))
      setPeriods(periods.slice(0, -1))
    }
    setStep(target)
  }
  const goNext = () => setStep(steps[position + 1])

  function savePeriod(period) {
    const next = [...periods, period]
    setPeriods(next)
    setDraft(EMPTY)
    if (logged.length + next.length >= PERIODS_ASKED) setStep('length')
  }

  async function finish() {
    setIsBusy(true)
    setError('')
    try {
      const { user: updated } = await finishSetup({
        periods: periods.map(({ startDate, endDate }) => ({ startDate, endDate: endDate || null })),
        typicalPeriodLength: shownLength === '' ? null : Number(shownLength),
        usualFlow: flow || null,
        diet,
        avoidFoods,
        allergies,
      })
      setUser(updated)
    } catch (saveError) {
      setError(saveError.message)
      setIsBusy(false)
    }
  }

  const isLengthValid = shownLength === '' || (Number.isInteger(Number(shownLength)) && Number(shownLength) >= 1 && Number(shownLength) <= 30)
  const next = <Button onClick={goNext}>Next</Button>

  const screens = {
    period: () => ({
      title: oldest ? `When was the period before ${formatDate(oldest)}?` : 'When was your most recent period?',
      help: 'Tap the first day, then the last day. You can change these later on the Periods page.',
      body: (
        <>
          <RangeCalendar key={max} {...draft} max={max} onChange={setDraft} />
          <p role="status" className="mt-3 text-sm text-slate-700">
            {draft.startDate
              ? draft.endDate
                ? `${formatDate(draft.startDate)} to ${formatDate(draft.endDate)} (${countDays(draft)} days)`
                : `First day: ${formatDate(draft.startDate)}. Now tap the last day.`
              : 'No day chosen yet.'}
          </p>
          {draft.startDate ? (
            <button type="button" className="mt-1 text-sm font-medium text-rose-700 hover:underline" onClick={() => setDraft(EMPTY)}>Clear dates</button>
          ) : null}
        </>
      ),
      actions: draft.startDate && !draft.endDate ? (
        <Button variant="secondary" onClick={() => savePeriod(draft)}>{oldest ? "I don't remember the last day" : "It hasn't ended, or I don't remember"}</Button>
      ) : draft.endDate ? (
        <Button onClick={() => savePeriod(draft)}>Next</Button>
      ) : (
        // Older periods are not asked after this: a skipped one in between would look like one very long cycle.
        <Button variant="secondary" onClick={() => setStep('length')}>I don&apos;t remember</Button>
      ),
    }),
    length: () => ({
      title: 'How many days does your period usually last?',
      help: fromDates && length === null ? 'Filled in from the dates you gave. Change it if it is not usual for you.' : 'Leave it empty if you are not sure.',
      body: (
        <Field label="Days" type="number" min="1" max="30" value={shownLength} onChange={(event) => setLength(event.target.value)} className="max-w-40" />
      ),
      actions: <Button onClick={goNext} disabled={!isLengthValid}>{shownLength === '' ? "I'm not sure, next" : 'Next'}</Button>,
    }),
    flow: () => ({
      title: 'How heavy is your flow usually?',
      help: 'Think of your heaviest days.',
      body: <ChoiceCards name="flow" legend="Usual flow" options={FLOW_CHOICES} value={flow} onChange={setFlow} />,
      actions: <Button onClick={goNext} disabled={flow === null}>Next</Button>,
    }),
    diet: () => ({
      title: 'What do you eat?',
      help: 'Meal ideas will always follow this.',
      body: <ChoiceCards name="diet" legend="Diet" options={DIET_OPTIONS} value={diet} onChange={setDiet} />,
      actions: next,
    }),
    avoid: () => ({
      title: 'Any foods you do not want to see?',
      help: 'Choose as many as you like, or go on if there are none.',
      body: <FoodPicker label="Foods to avoid" options={AVOID_OPTIONS} value={avoidFoods} onChange={setAvoidFoods} />,
      actions: next,
    }),
    allergies: () => ({
      title: 'Any food allergies?',
      help: 'Dishes with these main ingredients are never shown. Go on if there are none.',
      body: <FoodPicker label="Allergies" options={ALLERGY_OPTIONS} value={allergies} onChange={setAllergies} />,
      actions: <Button onClick={finish} disabled={isBusy}>{isBusy ? 'Saving...' : 'Finish'}</Button>,
    }),
  }
  const { title, help, body, actions } = screens[step]()

  return (
    <>
      <div className="flex items-center justify-between gap-3 text-sm text-slate-600">
        <p>Question {position + 1} of {steps.length}</p>
        <button type="button" className="hover:underline" onClick={() => logout().catch((logoutError) => setError(logoutError.message))}>Log out</button>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-rose-100" aria-hidden="true">
        <div className="h-full bg-rose-600" style={{ width: `${((position + 1) / steps.length) * 100}%` }} />
      </div>
      <h1 className="mt-5 text-2xl font-semibold tracking-[-0.03em] text-slate-900">{title}</h1>
      <p className="mt-1 mb-4 text-sm leading-6 text-slate-600">{help}</p>
      {body}
      {error ? <div className="mt-4"><Notice>{error}</Notice></div> : null}
      {/* The next question's button appears in the same place, so the second half of a double click must not press it. */}
      <div
        key={`${step}-${periods.length}`} className="mt-6 flex flex-wrap justify-between gap-3"
        onClickCapture={(event) => { if (event.detail > 1) event.stopPropagation() }}
      >
        {position > 0 ? <Button variant="secondary" onClick={goBack}>Back</Button> : <span />}
        {actions}
      </div>
    </>
  )
}

// Shown once, right after Register. Everything asked here can be changed later.
function SetupPage() {
  const { data, error, isLoading, reload } = useLoad(getPeriods)
  return (
    <main className="flex min-h-screen items-center justify-center p-3 sm:p-4">
      <div className="w-full max-w-2xl rounded-[28px] bg-[linear-gradient(135deg,#fff8fb_0%,#f7eef6_100%)] p-5 shadow-2xl sm:p-7">
        <LoadState isLoading={isLoading} error={error} onRetry={reload} />
        {data ? <SetupForm logged={data} /> : null}
      </div>
    </main>
  )
}

export default SetupPage
