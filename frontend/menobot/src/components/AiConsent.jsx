import { useState } from 'react'
import { useAuth } from '../auth/context'
import { Button, Card, Notice } from './ui'

// One permission for all three AI uses, so the text lists all of them.
function AiConsent({ onChange }) {
  const { user, setAiConsent } = useAuth()
  const [error, setError] = useState('')
  if (user.isDemo) return null

  async function save(allowed) {
    setError('')
    try {
      await setAiConsent(allowed)
      onChange?.()
    } catch (saveError) {
      setError(saveError.message)
    }
  }

  if (user.aiConsent) {
    return (
      <div className="text-sm">
        <button type="button" className="font-medium text-slate-600 hover:underline" onClick={() => save(false)}>Stop sharing with AI</button>
        {error ? <Notice>{error}</Notice> : null}
      </div>
    )
  }

  return (
    <Card title="Do you want to use AI?">
      <p className="text-sm leading-6 text-slate-700">If you agree, MenoBot sends the following to Groq, an outside AI provider:</p>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-slate-700">
        <li><strong>Chat:</strong> your question, recent chat messages, and only the health facts it needs, such as your phase.</li>
        <li><strong>Meals:</strong> the food group for today and a list of foods you can eat.</li>
        <li><strong>Insights:</strong> the averages shown on that page, only when you press the button.</li>
      </ul>
      <p className="mt-2 text-sm leading-6 text-slate-700">
        Your name and email are never added. AI never calculates your dates, scores or PCOS signs. You can stop any time, and
        everything except chat works without it.
      </p>
      <Button className="mt-4" onClick={() => save(true)}>I agree</Button>
      {error ? <div className="mt-3"><Notice>{error}</Notice></div> : null}
    </Card>
  )
}

export default AiConsent
