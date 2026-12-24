import { Link } from 'react-router-dom'
import { Edges, Rail } from './Pad'

const BUTTON = 'inline-flex items-center justify-center border px-5 py-2.5 text-sm font-medium disabled:opacity-55'
const VARIANTS = {
  primary: 'border-fill bg-fill text-on-fill enabled:hover:underline underline-offset-4',
  secondary: 'border-muted text-fg enabled:hover:border-fg enabled:hover:underline underline-offset-4',
  danger: 'border-accent text-accent enabled:hover:underline underline-offset-4',
}
const INPUT =
  'mt-1.5 w-full border border-muted bg-white/70 px-3.5 py-2.5 text-fg focus:bg-white focus-visible:outline-offset-0 disabled:text-muted'

export function Button({ variant = 'primary', className = '', type = 'button', ...props }) {
  return <button type={type} className={`${BUTTON} ${VARIANTS[variant]} ${className}`} {...props} />
}

export function ButtonLink({ variant = 'primary', className = '', ...props }) {
  return <Link className={`${BUTTON} ${VARIANTS[variant]} hover:underline ${className}`} {...props} />
}

export function TextLink({ className = '', ...props }) {
  return <Link className={`text-accent underline underline-offset-4 hover:decoration-2 ${className}`} {...props} />
}

export function Field({ label, hint, className = '', ...props }) {
  return (
    <label className={`block ${className}`}>
      <span className="text-sm">{label}</span>
      <input className={INPUT} {...props} />
      {hint ? <span className="mt-1 block text-xs text-muted">{hint}</span> : null}
    </label>
  )
}

export function Select({ label, options, ...props }) {
  return (
    <label className="block">
      <span className="text-sm">{label}</span>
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

// One sheet of paper with a title. Every page except the dashboard sits on it.
export function Page({ title, intro, children }) {
  return (
    <div className="mx-auto max-w-[920px]">
      <Rail />
      <div className="on-paper bg-paper px-5 pt-8 pb-10 sm:px-10 sm:pt-10">
        <h1 className="font-serif text-[2rem] leading-tight font-light sm:text-[2.6rem]">{title}</h1>
        {intro ? <p className="mt-3 max-w-[62ch] text-muted">{intro}</p> : null}
        <div className="mt-8 flex flex-col gap-9">{children}</div>
      </div>
      <Edges marks={[false, false, false]} />
    </div>
  )
}

// A part of a page, separated by a thin rule instead of a box.
export function Card({ title, eyebrow, badge, className = '', children }) {
  return (
    <section className={`min-w-0 border-t border-line pt-5 ${className}`}>
      {title || badge ? (
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <div>
            {eyebrow ? <p className="text-sm text-muted">{eyebrow}</p> : null}
            <h2 className="font-serif text-[1.4rem] leading-snug font-normal">{title}</h2>
          </div>
          {badge}
        </div>
      ) : null}
      {children}
    </section>
  )
}

const TONES = {
  alert: 'bg-[#f2d6c9]',
  caution: 'bg-[#f2e3bb]',
  good: 'bg-[#d5e3da]',
  plain: 'bg-edge',
}

export function Badge({ tone = 'plain', children }) {
  return <span className={`on-paper shrink-0 px-2.5 py-0.5 text-xs ${TONES[tone]}`}>{children}</span>
}

export function Notice({ tone = 'alert', children }) {
  return (
    <div role={tone === 'alert' ? 'alert' : 'status'} className={`on-paper px-4 py-3.5 text-sm ${TONES[tone]}`}>
      {children}
    </div>
  )
}

// The rule and the user's own values behind a result.
export function Why({ label = 'Why am I seeing this?', children }) {
  if (!children) return null
  return (
    <details className="mt-3 text-sm text-muted">
      <summary className="w-max max-w-full text-accent underline underline-offset-4">{label}</summary>
      <p className="max-w-[62ch] pt-2 [overflow-wrap:anywhere]">{children}</p>
    </details>
  )
}

// Shows loading and error states the same way on every page.
export function LoadState({ isLoading, error, onRetry }) {
  if (isLoading) return <p role="status" className="text-muted">Loading...</p>
  if (!error) return null
  return (
    <Notice>
      <p>{error}</p>
      <Button variant="secondary" className="mt-3" onClick={onRetry}>Try again</Button>
    </Notice>
  )
}
