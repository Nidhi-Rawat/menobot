import EmptyStateCard from '../components/EmptyStateCard'
import VideoList from '../components/VideoList'
import { Badge, Card, LoadState, Notice, Page, Why } from '../components/ui'
import { useLoad } from '../hooks/useLoad'
import { getRecommendations } from '../services/api'
import { formatDate } from '../utils/date'

function CarePage() {
  const { data, error, isLoading, reload } = useLoad(getRecommendations)

  return (
    <Page
      title="What may help today"
      intro="Chosen from your latest pain entry: stretching for mild pain, gentle poses for moderate pain, relaxation and breathing for severe pain."
    >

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
          ) : data.pain.doctorAdvice ? <Notice tone="caution">{data.pain.doctorAdvice}</Notice> : null}
          <Card eyebrow={`Based on ${formatDate(data.pain.logDate)}`} title={data.care.type} badge={<Badge tone="plain">Pain {data.pain.score}/10</Badge>}>
            <p className="mb-4 text-fg">{data.care.advice}</p>
            <VideoList videos={data.care.videos} />
            <p className="mt-3 text-xs text-muted">Pain score: {data.pain.note}</p>
            <Why>{data.care.reason}</Why>
          </Card>
        </>
      ) : null}
    </Page>
  )
}

export default CarePage
