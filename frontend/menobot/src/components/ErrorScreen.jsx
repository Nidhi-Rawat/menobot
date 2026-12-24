import { Component } from 'react'
import Pad from './Pad'
import { Button } from './ui'

// A whole-screen message on a calendar page: loading, server not reachable, or a crash.
export function MessageScreen({ title, children, onRetry }) {
  return (
    <main className="mx-auto max-w-[460px] px-4 py-10 sm:py-16">
      <Pad>
        <div role={onRetry ? 'alert' : 'status'} className="py-8">
          <h1 className="font-serif text-[1.75rem] leading-snug font-light">{title}</h1>
          {children ? <div className="mt-3 text-muted">{children}</div> : null}
          {onRetry ? <Button className="mt-6" onClick={onRetry}>Try again</Button> : null}
        </div>
      </Pad>
    </main>
  )
}

// Shows a readable page instead of a blank one if some screen breaks.
export class ErrorBoundary extends Component {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  render() {
    if (!this.state.hasError) return this.props.children
    return (
      <MessageScreen title="This page could not be shown" onRetry={() => window.location.assign('/')}>
        Something went wrong on our side. What you already saved is still there.
      </MessageScreen>
    )
  }
}
