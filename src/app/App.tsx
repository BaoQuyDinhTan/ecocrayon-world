import { ErrorBoundary } from './ErrorBoundary'
import { PanelHost } from './PanelHost'
import { Providers } from './providers'
import { Screens } from './screens'

export function App() {
  return (
    <Providers>
      <ErrorBoundary>
        <Screens />
        <PanelHost />
      </ErrorBoundary>
    </Providers>
  )
}
