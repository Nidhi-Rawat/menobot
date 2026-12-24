import { useEffect, useRef, useState } from 'react'
import { useAuth } from '../auth/context'
import AiConsent from '../components/AiConsent'
import { Button, Card, LoadState, Notice, Page } from '../components/ui'
import { useLoad } from '../hooks/useLoad'
import { clearChat, getChat, sendMessage } from '../services/api'

const QUICK_QUESTIONS = ['What can help with mild cramps?', 'What should I eat during this phase?', 'When is my next period?']

function Message({ role, source, children }) {
  const isUser = role === 'user'
  const tone = isUser
    ? 'ml-auto bg-edge px-4 py-3'
    : source === 'safety'
      ? 'border-2 border-brick-dark bg-[#f2d6c9] px-4 py-3'
      : 'max-w-[62ch]'
  return (
    <div className={`w-fit max-w-[88%] ${tone}`}>
      <p className="mb-1 text-xs text-muted">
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
    <Page
      title="Ask MenoBot"
      intro="For general questions about periods, food, movement and mood. It can be wrong, and it does not replace a doctor. In an emergency in India, call 112."
    >

      <LoadState isLoading={isLoading} error={loadError} onRetry={reload} />

      {data && !user.aiConsent ? <AiConsent onChange={() => setError('')} /> : null}
      {data && !user.aiConsent && !user.isDemo ? (
        <p className="text-sm text-muted">Urgent warning signs are answered by MenoBot itself, without AI.</p>
      ) : null}

      {data ? (
        <Card>
          <div className="h-[420px] space-y-5 overflow-y-auto pr-2" aria-live="polite">
            {messages.length === 0 && !pending ? <p className="text-sm text-muted">No messages yet.</p> : null}
            {messages.map((message) => (
              <Message key={message.id} role={message.role} source={message.source}>{message.content}</Message>
            ))}
            {pending ? (
              <>
                <Message role="user">{pending}</Message>
                <p className="text-sm text-muted">MenoBot is thinking...</p>
              </>
            ) : null}
            <div ref={endRef} />
          </div>

          {error ? <div className="mt-3"><Notice>{error}</Notice></div> : null}

          {user.isDemo ? (
            <p className="mt-3 text-sm text-muted">Chat is off in the demo. Create a free account to ask questions.</p>
          ) : (
            <>
              <div className="mt-3 flex flex-wrap gap-2">
                {QUICK_QUESTIONS.map((question) => (
                  <button
                    key={question} type="button" onClick={() => setInput(question)}
                    className="border border-muted px-3 py-2 text-left text-sm hover:border-fg"
                  >
                    {question}
                  </button>
                ))}
              </div>
              <form onSubmit={handleSubmit} className="mt-3 flex flex-col gap-3 sm:flex-row">
                <input
                  value={input} onChange={(event) => setInput(event.target.value)} maxLength={1000} aria-label="Your question"
                  placeholder="Type your question..."
                  className="min-w-0 flex-1 border border-muted bg-white/70 px-4 py-3 text-sm text-fg"
                />
                <Button type="submit" disabled={!input.trim() || Boolean(pending)}>{pending ? 'Sending...' : 'Send'}</Button>
              </form>
              <div className="mt-3 flex flex-wrap gap-4 text-sm">
                {messages.length > 0 ? (
                  <button
                    type="button" className="font-medium text-accent hover:underline"
                    onClick={() => window.confirm('Delete your whole chat history?') && run(clearChat)}
                  >
                    Delete chat history
                  </button>
                ) : null}
                {user.aiConsent ? <AiConsent /> : null}
              </div>
            </>
          )}
        </Card>
      ) : null}
    </Page>
  )
}

export default ChatPage
