import type { SaveState } from './types'

/** First view of the credits records the flag; repeated views are inert. */
export function markCreditsSeen(state: SaveState): SaveState {
  if (state.flags.creditsSeen) return state
  return { ...state, flags: { ...state.flags, creditsSeen: true } }
}
