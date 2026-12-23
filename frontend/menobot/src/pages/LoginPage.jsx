import { useState } from 'react'
import { useAuth } from '../auth/context'
import { Button, Field, Notice } from '../components/ui'

// Public on purpose. The demo account is read-only and holds synthetic data.
const DEMO = { email: 'demo@menobot.example', password: 'demo-menobot' }

function LoginPage() {
  const { login, register } = useAuth()
  const [isNew, setIsNew] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [isBusy, setIsBusy] = useState(false)
  const [error, setError] = useState('')
  const [isTaken, setIsTaken] = useState(false)

  const handleChange = ({ target }) => setForm((current) => ({ ...current, [target.name]: target.value }))

  async function run(action) {
    setIsBusy(true)
    setError('')
    setIsTaken(false)
    try {
      await action()
    } catch (actionError) {
      if (actionError.code === 'EMAIL_TAKEN') setIsTaken(true)
      else setError(actionError.message)
      setIsBusy(false)
    }
  }

  // Keeps the email. The password box is emptied, because it was meant for a new account.
  function goToLogin() {
    setIsNew(false)
    setIsTaken(false)
    setForm((current) => ({ ...current, email: current.email.replace(/\s/g, '').toLowerCase(), password: '' }))
  }

  function handleSubmit(event) {
    event.preventDefault()
    run(() => (isNew ? register(form) : login({ email: form.email, password: form.password })))
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md rounded-[28px] bg-[linear-gradient(135deg,#fff8fb_0%,#f7eef6_100%)] p-6 shadow-2xl">
        <p className="text-3xl font-semibold tracking-[-0.04em] text-slate-900">MenoBot</p>
        <p className="mt-1 text-sm text-slate-600">Track your cycle, and see the reason behind every result.</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <h1 className="text-lg font-semibold text-slate-900">{isNew ? 'Create your account' : 'Log in'}</h1>
          {isNew ? (
            <Field label="Name" name="name" autoComplete="name" value={form.name} onChange={handleChange} required maxLength={60} />
          ) : null}
          {/* Not type="email": the browser would refuse an email with a space before the server can clean it. */}
          <Field
            label="Email" name="email" type="text" inputMode="email" autoCapitalize="none" spellCheck="false" autoComplete="email"
            value={form.email} onChange={handleChange} required
          />
          <Field
            label="Password" name="password" type="password" value={form.password} onChange={handleChange} required
            autoComplete={isNew ? 'new-password' : 'current-password'} minLength={isNew ? 8 : undefined}
            hint={isNew ? 'At least 8 characters.' : undefined}
          />
          {error ? <Notice>{error}</Notice> : null}
          {isTaken ? (
            <Notice>
              <p>You already have an account.</p>
              <Button className="mt-3" onClick={goToLogin}>Log in</Button>
            </Notice>
          ) : null}
          <Button type="submit" className="w-full" disabled={isBusy}>
            {isBusy ? 'Please wait...' : isNew ? 'Create account' : 'Log in'}
          </Button>
        </form>

        <div className="mt-4 grid gap-3">
          <Button variant="secondary" onClick={() => { setIsNew(!isNew); setError(''); setIsTaken(false) }}>
            {isNew ? 'I already have an account' : 'Create a new account'}
          </Button>
          <Button variant="secondary" disabled={isBusy} onClick={() => run(() => login(DEMO))}>
            Look around with the demo (synthetic data)
          </Button>
        </div>
        <p className="mt-5 text-xs leading-5 text-slate-500">
          MenoBot gives general information. It is not medical advice and not a method of contraception.
        </p>
      </div>
    </main>
  )
}

export default LoginPage
