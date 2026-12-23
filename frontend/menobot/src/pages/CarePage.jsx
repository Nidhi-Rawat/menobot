import EmptyStateCard from '../components/EmptyStateCard'
import VideoList from '../components/VideoList'
import { Badge, Card, LoadState, Notice, PageHeader, Why } from '../components/ui'
import { useLoad } from '../hooks/useLoad'
import { getRecommendations } from '../services/api'
import { formatDate } from '../utils/date'

function CarePage() {
  const { data, error, isLoading, reload } = useLoad(getRecommendations)

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-4">
      <PageHeader eyebrow="Yoga and care" title="What may help today">
        Chosen from your latest pain entry: stretching for mild pain, gentle poses for moderate pain, relaxation and breathing for severe pain.
      </PageHeader>

      <LoadState isLoading={isLoading} error={error} onRetry={reload} />

      {data && !data.care ? (
        <EmptyStateCard title="Log how you feel first" description="Yoga and care tips are chosen from your latest pain entry." to="/pain" action="Open the pain log" />
      ) : null}

      {data?.care ? (
        <>
          {data.pain.category === 'severe' ? (
            <Notice>
              Your latest entry shows severe pain. If it is worse than usual, painkillers have not helped, you feel faint, or you
              could be pregnant, please see a doctor now.
            </Notice>
          ) : null}
          <Card eyebrow={`Based on ${formatDate(data.pain.logDate)}`} title={data.care.type} badge={<Badge tone="sky">Pain {data.pain.score}/10</Badge>}>
            <p className="mb-4 text-sm leading-6 text-slate-700">{data.care.advice}</p>
            <VideoList videos={data.care.videos} />
            <p className="mt-3 text-xs text-slate-500">Pain score: {data.pain.note}</p>
            <Why>{data.care.reason}</Why>
          </Card>
        </>
      ) : null}
    </div>
  )
}

export default CarePage
