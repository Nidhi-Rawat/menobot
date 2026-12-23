import { ButtonLink } from './ui'

function EmptyStateCard({
  title = 'Start with your last period',
  description = 'Log when your last period started. Add past periods too, if you remember them. Predictions, phases and meal ideas appear right after that.',
  to = '/periods',
  action = 'Log a period',
}) {
  return (
    <section className="rounded-xl border border-dashed border-rose-200 bg-white/90 p-6 shadow-md shadow-rose-100/20">
      <h2 className="text-2xl font-semibold tracking-[-0.04em] text-slate-900">{title}</h2>
      <p className="mt-3 max-w-xl text-sm leading-6 text-slate-600">{description}</p>
      <ButtonLink to={to} className="mt-5">{action}</ButtonLink>
    </section>
  )
}

export default EmptyStateCard
