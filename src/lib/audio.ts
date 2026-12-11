export type SfxId = 'click' | 'correct' | 'wrong' | 'harvest' | 'stamp'

const tones = {
  click: { pitch: 540, seconds: 0.07 },
  correct: { pitch: 880, seconds: 0.22 },
  wrong: { pitch: 350, seconds: 0.15 },
  harvest: { pitch: 660, seconds: 0.25 },
  stamp: { pitch: 440, seconds: 0.11 },
} satisfies Record<SfxId, { pitch: number; seconds: number }>

let context: AudioContext | undefined

/** Non-finite settings are treated as silence. */
export function clampVolume(volume: number): number {
  return Number.isFinite(volume) ? Math.min(1, Math.max(0, volume)) : 0
}

/** Call from a user gesture to start or resume audio. */
export function playSfx(id: SfxId, settings: { muted: boolean; volume: number }): void {
  const volume = clampVolume(settings.volume)
  if (settings.muted || volume === 0 || typeof AudioContext === 'undefined') return
  if (context?.state !== 'running' && globalThis.navigator?.userActivation?.isActive === false) return

  if (!context || context.state === 'closed') {
    try {
      context = new AudioContext()
    } catch {
      return // Audio availability should not block the action that triggered it.
    }
  }
  if (context.state === 'suspended') void context.resume().catch(() => {})

  const { pitch, seconds } = tones[id]
  const oscillator = context.createOscillator()
  const gain = context.createGain()
  const start = context.currentTime
  const end = start + seconds
  oscillator.frequency.setValueAtTime(pitch, start)
  gain.gain.setValueAtTime(0.12 * volume, start)
  gain.gain.linearRampToValueAtTime(0, end)
  oscillator.connect(gain)
  gain.connect(context.destination)
  oscillator.onended = () => gain.disconnect()
  oscillator.start(start)
  oscillator.stop(end)
}
