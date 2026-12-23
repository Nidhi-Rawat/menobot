import { Link } from 'react-router-dom'

const GRADIENT = 'bg-[linear-gradient(135deg,#7d5a7c_0%,#a07a98_100%)]'
const BUTTON =
  'inline-flex items-center justify-center rounded-xl px-5 py-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60'
const VARIANTS = {
  primary: `${GRADIENT} text-white shadow-md hover:opacity-95`,
  secondary: 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50',
  danger: 'border border-rose-200 bg-white text-rose-700 hover:bg-rose-50',
}
const INPUT =
  'mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-rose-400 focus:bg-white focus:ring-2 focus:ring-rose-100 disabled:text-slate-500'

export function Button({ variant = 'primary', className = '', type = 'button', ...props }) {
  return <button type={type} className={`${BUTTON} ${VARIANTS[variant]} ${className}`} {...props} />
}

export function ButtonLink({ variant = 'primary', className = '', ...props }) {
  return <Link className={`${BUTTON} ${VARIANTS[variant]} ${className}`} {...props} />
}

export function Field({ label, hint, className = '', ...props }) {
  return (
    <label className={`block ${className}`}>
      <span className="text-sm font-medium text-slate-700">{label}</span>
      <input className={INPUT} {...props} />
      {hint ? <span className="mt-1 block text-xs text-slate-500">{hint}</span> : null}
    </label>
  )
}

export function Select({ label, options, ...props }) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      <select className={INPUT} {...props}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  )
}

export function Card({ title, eyebrow, badge, className = '', children }) {
  return (
    <section className={`min-w-0 rounded-xl border border-white/70 bg-white/90 p-4 shadow-md shadow-rose-100/30 ${className}`}>
      {title || badge ? (
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            {eyebrow ? <p className="text-sm font-medium text-slate-500">{eyebrow}</p> : null}
            <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
          </div>
          {badge}
        </div>
      ) : null}
      {children}
    </section>
  )
}

const BADGE_TONES = {
  rose: 'border-rose-200 bg-rose-50 text-rose-700',
  amber: 'border-amber-200 bg-amber-50 text-amber-800',
  green: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  sky: 'border-sky-200 bg-sky-50 text-sky-800',
}

export function Badge({ tone = 'rose', children }) {
  return (
    <span className={`shrink-0 rounded-lg border px-3 py-1 text-xs font-semibold ${BADGE_TONES[tone]}`}>{children}</span>
  )
}

export function PageHeader({ eyebrow, title, children }) {
  return (
    <header className="rounded-xl border border-white/70 bg-white/80 p-4 shadow-md shadow-rose-100/30">
      <p className="text-xs font-medium uppercase tracking-[0.22em] text-rose-600">{eyebrow}</p>
      <h1 className="mt-2 text-2xl font-semibold tracking-[-0.04em] text-slate-900 sm:text-[2rem]">{title}</h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">{children}</p>
    </header>
  )
}

export function Notice({ tone = 'rose', children }) {
  return (
    <div role={tone === 'rose' ? 'alert' : 'status'} className={`rounded-xl border p-4 text-sm leading-6 ${BADGE_TONES[tone]}`}>
      {children}
    </div>
  )
}

// The rule and the user's own values behind a result.
export function Why({ children }) {
  if (!children) return null
  return (
    <details className="mt-3 text-sm text-slate-600">
      <summary className="cursor-pointer font-medium text-rose-700">Why am I seeing this?</summary>
      <p className="mt-2 rounded-lg bg-slate-50 p-3 leading-6 [overflow-wrap:anywhere]">{children}</p>
    </details>
  )
}

// Shows loading and error states the same way on every page.
export function LoadState({ isLoading, error, onRetry }) {
  if (isLoading) return <Card><p role="status" className="text-sm text-slate-500">Loading...</p></Card>
  if (!error) return null
  return (
    <Notice>
      <p>{error}</p>
      <Button variant="secondary" className="mt-3" onClick={onRetry}>Try again</Button>
    </Notice>
  )
}
