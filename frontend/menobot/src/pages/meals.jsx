import { useAuth } from '../auth/context'
import AiConsent from '../components/AiConsent'
import EmptyStateCard from '../components/EmptyStateCard'
import MealCard from '../components/MealCard'
import { Card, LoadState, Notice, Page, Why } from '../components/ui'
import { useLoad } from '../hooks/useLoad'
import { getMeals } from '../services/api'

function MealsPage() {
  const { user } = useAuth()
  const { data, error, isLoading, isRefreshing, reload } = useLoad(getMeals)
  const meals = data?.meals

  return (
    <Page
      title="What to eat today"
      intro="Fixed rules choose the food group from your phase. Every dish is checked against your diet, avoided foods and allergies before you see it."
    >

      {isRefreshing && user.aiConsent ? <p role="status" className="text-sm text-muted">Finding dishes for today. This can take a few seconds.</p> : null}
      <LoadState isLoading={isLoading} error={error} onRetry={reload} />
      {data && !meals ? <EmptyStateCard /> : null}

      {meals ? (
        <>
          <Card eyebrow={`${data.phase.label} phase, cycle day ${data.phase.cycleDay}`} title={`Focus: ${meals.nutrient}`}>
            <p className="text-sm text-muted">Change your diet, avoided foods or allergies in Profile and settings.</p>
            <Why>{meals.reason}</Why>
          </Card>
          {meals.unknownFoods.length ? (
            <Notice tone="caution">
              We do not know these foods, so we can only look for the word in a dish: <strong>{meals.unknownFoods.join(', ')}</strong>. Please check the
              ingredients yourself.
            </Notice>
          ) : null}
          <div className="grid gap-x-10 gap-y-9 md:grid-cols-2">
            {meals.meals.map((meal) => <MealCard key={`${meal.type}-${meal.options[0]?.name}`} {...meal} />)}
          </div>
          <p className="text-sm text-muted">{meals.note}</p>
          <AiConsent onChange={reload} />
        </>
      ) : null}
    </Page>
  )
}

export default MealsPage
