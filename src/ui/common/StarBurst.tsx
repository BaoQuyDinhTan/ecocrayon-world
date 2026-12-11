import { useEffect, useState } from 'react'

const burstDuration = 700

export function StarBurst() {
  const [visible, setVisible] = useState(true)
  useEffect(() => {
    // Expiry is independent of CSS animation (which can stop or restart on
    // a preference change).
    const timer = window.setTimeout(() => setVisible(false), burstDuration)
    return () => window.clearTimeout(timer)
  }, [])

  if (!visible) return null
  return (
    <span className="star-burst" aria-hidden="true" style={{ animationDuration: `${burstDuration}ms` }}>
      <span>✦</span><span>★</span><span>✧</span>
    </span>
  )
}
