import { useState } from 'react'
import { useAuth } from '../auth/context'
import Pad from '../components/Pad'
import { Button, Field, Notice } from '../components/ui'

// Public on purpose. The demo account is read-only and holds synthetic data.
const DEMO = { email: 'demo@menobot.example', password: 'demo-menobot' }

const DISCLAIMER = 'MenoBot gives general information. It is not medical advice and not a method of contraception.'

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
    <main className="mx-auto grid min-h-screen max-w-[1044px] items-center gap-8 px-4 py-8 md:grid-cols-[1fr_minmax(0,460px)] md:gap-16 lg:px-10">
      <div className="md:self-start md:pt-24">
        <p className="font-serif text-[2.4rem] leading-tight font-light lg:text-[3.4rem]">MenoBot</p>
        <p className="mt-2 max-w-[34ch]">Track your cycle, and see the reason behind every result.</p>
        <p className="mt-6 hidden max-w-[38ch] text-sm text-muted md:block">Other users cannot see your entries. You can delete your account and everything in it at any time.</p>
        <p className="mt-3 hidden max-w-[38ch] text-sm text-muted md:block">{DISCLAIMER}</p>
      </div>
      <Pad>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <h1 className="font-serif text-[1.75rem] leading-snug font-light">{isNew ? 'Create your account' : 'Log in'}</h1>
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
      </Pad>
      <p className="text-sm text-muted md:hidden">Other users cannot see your entries. {DISCLAIMER}</p>
    </main>
  )
}

export default LoginPage
