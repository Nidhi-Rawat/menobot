import { useState } from 'react'
import { Badge, Button, Card } from './ui'

// The backend sends several checked dishes for each meal. "Show another" moves to the next one.
function MealCard({ type, options }) {
  const [index, setIndex] = useState(0)
  const title = type.charAt(0).toUpperCase() + type.slice(1)
  if (options.length === 0) {
    return (
      <Card title={title}>
        <p className="text-muted">No dish in our library fits all your food limits for this meal. You can change them in your profile.</p>
      </Card>
    )
  }

  const dish = options[index % options.length]
  return (
    <Card title={title} badge={<Badge tone={dish.source === 'ai' ? 'plain' : 'good'}>{dish.source === 'ai' ? 'AI idea, checked' : 'MenoBot library'}</Badge>}>
      <div aria-live="polite">
        <h3 className="font-medium">{dish.name}</h3>
        <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
          <dt className="text-muted">Ingredients</dt><dd className="text-fg">{dish.ingredients.join(', ')}</dd>
          <dt className="text-muted">Portion</dt><dd className="text-fg">{dish.portion}</dd>
          <dt className="text-muted">Time</dt><dd className="text-fg">About {dish.minutes} minutes</dd>
          <dt className="text-muted">Why today</dt><dd className="text-fg">{dish.why}</dd>
        </dl>
      </div>
      {options.length > 1 ? (
        <Button variant="secondary" className="mt-3 !py-2" aria-label={`Show another ${type}`} onClick={() => setIndex(index + 1)}>Show another</Button>
      ) : (
        <p className="mt-3 text-sm text-muted">This is the only dish that fits your food limits.</p>
      )}
    </Card>
  )
}

export default MealCard
