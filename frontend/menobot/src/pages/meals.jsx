import { useAuth } from '../auth/context'
import AiConsent from '../components/AiConsent'
import EmptyStateCard from '../components/EmptyStateCard'
import MealCard from '../components/MealCard'
import { Card, LoadState, Notice, PageHeader, Why } from '../components/ui'
import { useLoad } from '../hooks/useLoad'
import { getMeals } from '../services/api'

function MealsPage() {
  const { user } = useAuth()
  const { data, error, isLoading, isRefreshing, reload } = useLoad(getMeals)
  const meals = data?.meals

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-4">
      <PageHeader eyebrow="Meals" title="What to eat today">
        Fixed rules choose the food group from your phase. Every dish is checked against your diet, avoided foods and allergies
        before you see it.
      </PageHeader>

      {isRefreshing && user.aiConsent ? <p role="status" className="text-sm text-slate-600">Finding dishes for today. This can take a few seconds.</p> : null}
      <LoadState isLoading={isLoading} error={error} onRetry={reload} />
      {data && !meals ? <EmptyStateCard /> : null}

      {meals ? (
        <>
          <Card eyebrow={`${data.phase.label} phase, cycle day ${data.phase.cycleDay}`} title={`Focus: ${meals.nutrient}`}>
            <p className="text-sm text-slate-600">Change your diet, avoided foods or allergies in Profile and settings.</p>
            <Why>{meals.reason}</Why>
          </Card>
          {meals.unknownFoods.length ? (
            <Notice tone="amber">
              We do not know these foods, so we can only look for the word in a dish: <strong>{meals.unknownFoods.join(', ')}</strong>. Please check the
              ingredients yourself.
            </Notice>
          ) : null}
          <div className="grid gap-4 md:grid-cols-2">
            {meals.meals.map((meal) => <MealCard key={`${meal.type}-${meal.options[0]?.name}`} {...meal} />)}
          </div>
          <p className="text-sm text-slate-600">{meals.note}</p>
          <AiConsent onChange={reload} />
        </>
      ) : null}
    </div>
  )
}

export default MealsPage
