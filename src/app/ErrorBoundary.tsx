import { Component, type ReactNode } from 'react'
import { COPY } from '../game/data/copy.vi'
import { Button } from '../ui/common/Button'
import { Card } from '../ui/common/Card'

export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (!this.state.failed) return this.props.children

    return (
      <main className="menu-screen">
        <Card className="menu-card">
          <div role="alert">
            <h1>{COPY['error.heading']}</h1>
            <p>{COPY['error.body']}</p>
          </div>
          <Button autoFocus onClick={() => window.location.reload()}>{COPY['error.retry']}</Button>
        </Card>
      </main>
    )
  }
}
