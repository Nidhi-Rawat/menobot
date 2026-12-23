import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/context'
import AccuracyCard from '../components/AccuracyCard'
import AiConsent from '../components/AiConsent'
import DayBars from '../components/DayBars'
import HealthTrendsChart from '../components/HealthTrendsChart'
import PeriodAdvice from '../components/PeriodAdvice'
import { Button, Card, LoadState, Notice, PageHeader, Why } from '../components/ui'
import { useLoad } from '../hooks/useLoad'
import { explainInsights, getRecommendations, getSymptoms } from '../services/api'
import { getFlowLabel } from '../utils/options'

const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`

function Explanation() {
  const { user } = useAuth()
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const [isBusy, setIsBusy] = useState(false)
  if (user.isDemo) return null
  if (!user.aiConsent) return <AiConsent />

  async function handleClick() {
    setIsBusy(true)
    setError('')
    try {
      setText((await explainInsights()).text)
    } catch (explainError) {
      setError(explainError.message)
    } finally {
      setIsBusy(false)
    }
  }

  return (
    <Card title="Explain these numbers">
      {text ? <p className="text-sm leading-6 text-slate-800" aria-live="polite">{text}</p> : null}
      {error ? <Notice>{error}</Notice> : null}
      <p className="mt-2 text-xs text-slate-500">Written by AI from the averages on this page. MenoBot calculated every number.</p>
      <div className="mt-3 flex flex-wrap items-center gap-4">
        <Button variant="secondary" className="!py-2" disabled={isBusy} onClick={handleClick}>{isBusy ? 'Writing...' : 'Explain in simple words'}</Button>
        <AiConsent />
      </div>
    </Card>
  )
}

function InsightsPage() {
  const results = useLoad(getRecommendations)
  const symptoms = useLoad(getSymptoms)
  const isReady = results.data && symptoms.data
  const stats = results.data?.stats

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-4">
      <PageHeader eyebrow="Insights" title="Your patterns">Averages from your own logs. MenoBot&apos;s code calculates every number here.</PageHeader>

      <LoadState
        isLoading={results.isLoading || symptoms.isLoading} error={results.error || symptoms.error}
        onRetry={() => { results.reload(); symptoms.reload() }}
      />

      {isReady ? (
        <>
          <PeriodAdvice advice={results.data.periodAdvice} />

          {stats.nextSteps.length ? (
            <Card title="What to log next">
              <ul className="space-y-2 text-sm leading-6 text-slate-700">
                {stats.nextSteps.map((step) => (
                  <li key={step.text}>{step.text} <Link to={step.to} className="font-semibold text-rose-700 hover:underline">Log it</Link></li>
                ))}
              </ul>
            </Card>
          ) : null}

          <div className="grid gap-4 md:grid-cols-3">
            <Card eyebrow="Average cycle length" title={stats.cycle ? `${stats.cycle.average} days` : 'Not enough data'}>
              <p className="text-sm leading-6 text-slate-600">{stats.cycle ? `From ${plural(stats.cycle.count, 'cycle')}.` : 'Needs 2 logged periods.'}</p>
              {stats.cycle ? <Why>The days between period starts were {stats.cycle.values.join(', ')}. The average is rounded to a whole day. Up to 6 recent cycles are used.</Why> : null}
            </Card>
            <Card eyebrow="How much your cycles vary" title={stats.cycle?.count > 1 ? plural(stats.cycle.difference, 'day') : 'Not enough data'}>
              <p className="text-sm leading-6 text-slate-600">
                {stats.cycle?.count > 1 ? `Shortest ${stats.cycle.shortest} days, longest ${stats.cycle.longest} days.` : 'Needs 3 logged periods.'}
              </p>
            </Card>
            <Card eyebrow="Average period length" title={stats.period ? plural(stats.period.average, 'day') : 'Not enough data'}>
              <p className="text-sm leading-6 text-slate-600">{stats.period ? `From ${plural(stats.period.count, 'period')} with a first and last day.` : 'Needs a period with a first and last day.'}</p>
              {stats.period ? <Why>Your periods lasted {stats.period.values.join(', ')} days. The average is rounded to a whole day.</Why> : null}
            </Card>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card title="Flow by period day">
              {stats.flowByDay.length ? (
                <>
                  <p className="mb-3 text-sm leading-6 text-slate-700">{stats.heaviestDays.length ? `Heaviest: day ${stats.heaviestDays.join(' and ')}. ` : ''}Taller means heavier, and a full bar is heavy flow.</p>
                  <DayBars
                    title="Average flow by period day" items={stats.flowByDay} max={5} minDays={5} dayLabel="Day of your period" color="#b83a5e"
                    describe={(item) => `Day ${item.day}: about ${getFlowLabel(item.average).toLowerCase()} (${item.average} of 5, ${plural(item.count, 'log')})`}
                  />
                </>
              ) : <p className="text-sm leading-6 text-slate-600">Not enough data. Log the flow on the days of a period.</p>}
            </Card>
            <Card title="Pain by cycle day">
              {stats.painByDay.length ? (
                <>
                  <p className="mb-3 text-sm leading-6 text-slate-700">Average pain score out of 10. {stats.painNote}.</p>
                  <DayBars
                    title="Average pain score by cycle day" items={stats.painByDay} max={10} minDays={7} dayLabel="Day of your cycle" color="#7d5a7c"
                    describe={(item) => `Day ${item.day}: ${item.average} of 10 (${plural(item.count, 'log')})`}
                  />
                </>
              ) : <p className="text-sm leading-6 text-slate-600">Not enough data. Log how you feel on a day after your first logged period.</p>}
            </Card>
          </div>

          <AccuracyCard accuracy={stats.accuracy} />
          {stats.facts.length ? <Explanation /> : null}
          {symptoms.data.length > 1 ? <HealthTrendsChart history={symptoms.data} /> : null}

          {results.data.insights.length ? (
            <div className="grid gap-4 md:grid-cols-3">
              {results.data.insights.map((insight) => (
                <Card key={insight.text}>
                  <p className="text-sm leading-6 text-slate-800">{insight.text}</p>
                  <Why>{insight.reason}</Why>
                </Card>
              ))}
            </div>
          ) : null}
        </>
      ) : null}
    </div>
  )
}

export default InsightsPage
