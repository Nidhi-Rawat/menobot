import AccuracyCard from '../components/AccuracyCard'
import EmptyStateCard from '../components/EmptyStateCard'
import HealthTrendsChart from '../components/HealthTrendsChart'
import { Card, LoadState, PageHeader, Why } from '../components/ui'
import { useLoad } from '../hooks/useLoad'
import { getRecommendations, getSymptoms } from '../services/api'

function InsightsPage() {
  const results = useLoad(getRecommendations)
  const symptoms = useLoad(getSymptoms)
  const isReady = results.data && symptoms.data
  const cycle = results.data?.cycle

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-4">
      <PageHeader eyebrow="Insights" title="Your patterns">Simple comparisons of your own entries over time.</PageHeader>

      <LoadState
        isLoading={results.isLoading || symptoms.isLoading} error={results.error || symptoms.error}
        onRetry={() => { results.reload(); symptoms.reload() }}
      />

      {isReady && symptoms.data.length === 0 ? (
        <EmptyStateCard title="No symptom entries yet" description="Log how you feel on a few days to see trends." to="/pain" action="Open the pain log" />
      ) : null}
      {isReady && symptoms.data.length > 0 ? <HealthTrendsChart history={symptoms.data} /> : null}

      {isReady && results.data.insights.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-3">
          {results.data.insights.map((insight) => (
            <Card key={insight.text}>
              <p className="text-sm leading-6 text-slate-800">{insight.text}</p>
              <Why>{insight.reason}</Why>
            </Card>
          ))}
        </div>
      ) : null}

      {isReady ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {cycle ? (
            <Card eyebrow="Usual cycle length" title={`${cycle.length} days`}>
              <p className="text-sm leading-6 text-slate-600">
                {cycle.gaps.length ? `Recent gaps: ${cycle.gaps.join(', ')} days` : 'No gaps logged yet.'}
              </p>
              <Why>{cycle.reason}</Why>
            </Card>
          ) : null}
          <AccuracyCard accuracy={results.data.accuracy} />
        </div>
      ) : null}
    </div>
  )
}

export default InsightsPage
