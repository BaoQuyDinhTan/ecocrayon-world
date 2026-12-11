import type { CSSProperties, ReactNode } from 'react'
import { useGame } from '../game/store'
import { themeVariables } from '../theme'

export function Providers({ children }: { children: ReactNode }) {
  const reducedMotion = useGame((store) => store.state.settings.reducedMotion)
  return (
    <div className="app-shell" data-reduced-motion={reducedMotion} style={themeVariables as CSSProperties}>
      {children}
    </div>
  )
}
