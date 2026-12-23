import { useState } from 'react'
import { useAuth } from '../auth/context'
import EmptyStateCard from '../components/EmptyStateCard'
import MealList from '../components/MealList'
import { Badge, Card, LoadState, PageHeader, Select, Why } from '../components/ui'
import { useLoad } from '../hooks/useLoad'
import { getRecommendations } from '../services/api'
import { DIET_OPTIONS, REGION_OPTIONS } from '../utils/options'

function MealsPage() {
  const { user } = useAuth()
  const [region, setRegion] = useState(user.region)
  const [diet, setDiet] = useState(user.diet)
  const { data, error, isLoading, reload } = useLoad(getRecommendations, `?region=${region}&diet=${diet}`)

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-4">
      <PageHeader eyebrow="Meals" title="Food ideas for your current phase">
        Fixed rules match each phase to a nutrient. No AI is used here.
      </PageHeader>

      <LoadState isLoading={isLoading} error={error} onRetry={reload} />
      {data && !data.meals ? <EmptyStateCard /> : null}

      {data?.meals ? (
        <>
          <Card>
            <div className="grid gap-4 sm:grid-cols-2">
              <Select label="Food region" value={region} onChange={(event) => setRegion(event.target.value)} options={REGION_OPTIONS} />
              <Select label="Diet" value={diet} onChange={(event) => setDiet(event.target.value)} options={DIET_OPTIONS} />
            </div>
          </Card>
          <Card eyebrow={`${data.phase.label} phase`} title={`Focus: ${data.meals.nutrient}`} badge={<Badge tone="green">{data.meals.items.length} ideas</Badge>}>
            <MealList items={data.meals.items} />
            <p className="mt-3 text-sm text-slate-500">{data.meals.note}</p>
            <Why>{data.meals.reason}</Why>
          </Card>
        </>
      ) : null}
    </div>
  )
}

export default MealsPage
