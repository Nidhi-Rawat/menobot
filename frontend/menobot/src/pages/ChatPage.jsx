import { useEffect, useRef, useState } from 'react'
import { useAuth } from '../auth/context'
import { Button, Card, LoadState, Notice, PageHeader } from '../components/ui'
import { useLoad } from '../hooks/useLoad'
import { clearChat, getChat, sendMessage, setChatConsent } from '../services/api'

const QUICK_QUESTIONS = ['What can help with mild cramps?', 'What should I eat during this phase?', 'When is my next period?']

function Message({ role, source, children }) {
  const isUser = role === 'user'
  const tone = isUser
    ? 'ml-auto bg-[#7d5a7c] text-white'
    : source === 'safety'
      ? 'border-2 border-rose-500 bg-rose-50 text-slate-900'
      : 'bg-white text-slate-800'
  return (
    <div className={`max-w-[88%] rounded-xl px-4 py-3 text-sm leading-6 shadow-sm ${tone}`}>
      <p className="mb-1 text-xs font-semibold opacity-80">
        {isUser ? 'You' : source === 'safety' ? 'Important safety message' : 'MenoBot (AI answer)'}
      </p>
      <p className="whitespace-pre-wrap [overflow-wrap:anywhere]">{children}</p>
    </div>
  )
}

function ChatPage() {
  const { user } = useAuth()
  const { data, error: loadError, isLoading, reload } = useLoad(getChat)
  const [input, setInput] = useState('')
  const [pending, setPending] = useState('')
  const [error, setError] = useState('')
  const endRef = useRef(null)
  const messages = data?.messages

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'nearest' })
  }, [messages, pending])

  async function run(action) {
    setError('')
    try {
      await action()
      reload()
      return true
    } catch (actionError) {
      setError(actionError.message)
      return false
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const message = input.trim()
    if (!message || pending) return
    setPending(message)
    // The text stays in the box if sending fails, so nothing has to be typed again.
    if (await run(() => sendMessage(message))) setInput((current) => (current.trim() === message ? '' : current))
    setPending('')
  }

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-4">
      <PageHeader eyebrow="Assistant" title="Ask MenoBot">
        For general questions about periods, food, movement and mood. It can be wrong, and it does not replace a doctor. In an
        emergency in India, call 112.
      </PageHeader>

      <LoadState isLoading={isLoading} error={loadError} onRetry={reload} />

      {data && !data.consent && !user.isDemo ? (
        <Card title="Before you start">
          <p className="text-sm leading-6 text-slate-700">
            Your question, your recent chat messages, and only the health facts the question needs (such as your phase or pain
            score) are sent to Groq, an outside AI provider. Your name and email are not sent. Your chat is saved in your
            MenoBot account, and you can delete it any time.
          </p>
          <p className="mt-2 text-sm leading-6 text-slate-700">Urgent warning signs are answered by MenoBot itself, without AI.</p>
          <Button className="mt-4" onClick={() => run(() => setChatConsent(true))}>I agree, start chatting</Button>
        </Card>
      ) : null}

      {data ? (
        <Card>
          <div className="h-[360px] space-y-3 overflow-y-auto rounded-xl bg-slate-50 p-3" aria-live="polite">
            {messages.length === 0 && !pending ? <p className="text-sm text-slate-500">No messages yet.</p> : null}
            {messages.map((message) => (
              <Message key={message.id} role={message.role} source={message.source}>{message.content}</Message>
            ))}
            {pending ? (
              <>
                <Message role="user">{pending}</Message>
                <p className="text-sm text-slate-500">MenoBot is thinking...</p>
              </>
            ) : null}
            <div ref={endRef} />
          </div>

          {error ? <div className="mt-3"><Notice>{error}</Notice></div> : null}

          {user.isDemo ? (
            <p className="mt-3 text-sm text-slate-600">Chat is off in the demo. Create a free account to ask questions.</p>
          ) : (
            <>
              <div className="mt-3 flex flex-wrap gap-2">
                {QUICK_QUESTIONS.map((question) => (
                  <button
                    key={question} type="button" onClick={() => setInput(question)}
                    className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800 hover:bg-rose-100"
                  >
                    {question}
                  </button>
                ))}
              </div>
              <form onSubmit={handleSubmit} className="mt-3 flex flex-col gap-3 sm:flex-row">
                <input
                  value={input} onChange={(event) => setInput(event.target.value)} maxLength={1000} aria-label="Your question"
                  placeholder="Type your question..."
                  className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none focus:border-rose-400 focus:bg-white"
                />
                <Button type="submit" disabled={!input.trim() || Boolean(pending)}>{pending ? 'Sending...' : 'Send'}</Button>
              </form>
              <div className="mt-3 flex flex-wrap gap-4 text-sm">
                {messages.length > 0 ? (
                  <button
                    type="button" className="font-medium text-rose-700 hover:underline"
                    onClick={() => window.confirm('Delete your whole chat history?') && run(clearChat)}
                  >
                    Delete chat history
                  </button>
                ) : null}
                {data.consent ? (
                  <button type="button" className="font-medium text-slate-600 hover:underline" onClick={() => run(() => setChatConsent(false))}>
                    Stop sharing with AI
                  </button>
                ) : null}
              </div>
            </>
          )}
        </Card>
      ) : null}
    </div>
  )
}

export default ChatPage
