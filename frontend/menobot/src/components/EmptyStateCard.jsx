import { ButtonLink } from './ui'

function EmptyStateCard({
  title = 'Start with your last period',
  description = 'Log when your last period started. Add past periods too, if you remember them. Predictions, phases and meal ideas appear right after that.',
  to = '/periods',
  action = 'Log a period',
}) {
  return (
    <section>
      <h2 className="font-serif text-[1.75rem] leading-snug font-light">{title}</h2>
      <p className="mt-3 max-w-[62ch] text-muted">{description}</p>
      <ButtonLink to={to} className="mt-6">{action}</ButtonLink>
    </section>
  )
}

export default EmptyStateCard
