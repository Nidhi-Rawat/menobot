import { Link } from 'react-router-dom'
import CycleCalendar from '../components/CycleCalendar'
import EmptyStateCard from '../components/EmptyStateCard'
import PeriodAdvice from '../components/PeriodAdvice'
import { Badge, ButtonLink, Card, LoadState, Notice, Why } from '../components/ui'
import { useLoad } from '../hooks/useLoad'
import { getRecommendations } from '../services/api'
import { formatDate, formatShortDate } from '../utils/date'

const PAIN_TONES = { mild: 'green', moderate: 'amber', severe: 'rose' }

function describeWait({ daysUntil, daysLate }) {
  if (daysLate > 0) return `${daysLate} day${daysLate === 1 ? '' : 's'} later than expected`
  if (daysUntil === 0) return 'Expected today'
  return `In about ${daysUntil} day${daysUntil === 1 ? '' : 's'}`
}

const MoreLink = ({ to, children }) => (
  <Link to={to} className="mt-3 inline-block text-sm font-semibold text-rose-700 hover:underline">{children}</Link>
)

function Dashboard() {
  const { data, error, isLoading, reload } = useLoad(getRecommendations)

  if (!data) return <div className="mx-auto max-w-6xl"><LoadState isLoading={isLoading} error={error} onRetry={reload} /></div>
  if (!data.prediction) return <div className="mx-auto max-w-6xl"><EmptyStateCard /></div>

  const { phase, prediction, pain, meals, care, pcos } = data

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-4">
      <h1 className="text-2xl font-semibold tracking-[-0.04em] text-slate-900 sm:text-[2rem]">Cycle Dashboard</h1>

      <PeriodAdvice advice={data.periodAdvice} />
      {pcos.level === 'several' ? (
        <Notice tone="amber">
          PCOS awareness: {pcos.message} <strong>{pcos.disclaimer}</strong>{' '}
          <Link to="/pcos" className="font-semibold underline">See the signs</Link>
        </Notice>
      ) : null}

      <div className="grid gap-4 md:grid-cols-3">
        <Card eyebrow="Today" title={phase.isLate ? 'Period is late' : `${phase.label} phase`}>
          <p className="text-sm text-slate-600">Cycle day {phase.cycleDay}</p>
          <Why>{phase.reason}</Why>
          <MoreLink to="/periods">Log today&apos;s flow</MoreLink>
        </Card>

        <Card eyebrow="Next period (estimate)" title={formatDate(prediction.date)}>
          <p className="text-sm text-slate-600">{describeWait(prediction)}</p>
          <p className="mt-1 text-sm text-slate-600">
            Likely between {formatShortDate(prediction.earliest)} and {formatShortDate(prediction.latest)}
          </p>
          {prediction.roughNote ? <p className="mt-2 text-sm font-medium text-amber-800">{prediction.roughNote}</p> : null}
          <Why>{prediction.reason}</Why>
        </Card>

        <Card
          eyebrow="Latest pain score" title={pain ? `${pain.score}/10` : 'No entry yet'}
          badge={pain ? <Badge tone={PAIN_TONES[pain.category]}>{pain.category}</Badge> : null}
        >
          {pain ? (
            <>
              <p className="mb-1 text-xs text-slate-500">{pain.note}</p>
              <p className="text-sm text-slate-600">Logged for {formatDate(pain.logDate)}</p>
              <Why>{pain.reason}</Why>
            </>
          ) : null}
          <MoreLink to="/pain">{pain ? 'Log today' : 'Log how you feel'}</MoreLink>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <CycleCalendar today={data.today} />

        <div className="flex min-w-0 flex-col gap-4">
          {phase.isLate ? (
            <Card title="Did your period start?">
              <p className="text-sm leading-6 text-slate-600">Log it to update your phase and prediction.</p>
              <ButtonLink to="/periods" className="mt-3">Log a period</ButtonLink>
            </Card>
) : phase.ovulationDate ? (
            <Card eyebrow="Estimate only" title="Ovulation and fertile days">
              <p className="text-sm leading-6 text-slate-700">
                Ovulation: around {formatDate(phase.ovulationDate)}
                <br />
                Fertile days: {formatShortDate(phase.fertileStart)} to {formatShortDate(phase.fertileEnd)}
              </p>
              <p className="mt-2 text-sm font-medium text-rose-700">Do not use this as contraception.</p>
            </Card>
          ) : null}

          {care ? (
            <Card eyebrow="Care for you" title={care.type}>
              <p className="text-sm leading-6 text-slate-700">{care.advice}</p>
              <Why>{care.reason}</Why>
              <MoreLink to="/care">See yoga videos</MoreLink>
            </Card>
          ) : null}
        </div>
      </div>

      <Card eyebrow="Meals for today" title={`Focus: ${meals.nutrient}`}>
        <ul className="grid gap-2 sm:grid-cols-2">
          {meals.meals.map(({ type, options }) => (
            <li key={type} className="rounded-xl bg-slate-50 p-3 text-sm">
              <span className="block text-xs font-medium capitalize text-slate-500">{type}</span>
              <span className="font-semibold text-slate-900">{options[0]?.name ?? 'No dish fits your food limits'}</span>
            </li>
          ))}
        </ul>
        <Why>{meals.reason}</Why>
        <MoreLink to="/meals">See ingredients, portions and more dishes</MoreLink>
      </Card>
    </div>
  )
}

export default Dashboard
