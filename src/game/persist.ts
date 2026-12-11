import type { PersistStorage } from 'zustand/middleware'
import { assertDurableInvariants, CHAPTER_ORDER, FACTORY_STEP_ORDER } from './invariants'
import type { BadgeId, LessonId, SaveState, ZoneId } from './types'

export const SAVE_VERSION = 1

const zones: readonly ZoneId[] = ['plaza', 'school', 'garden', 'factory', 'studio', 'gallery']
const lessons: readonly LessonId[] = ['name.carrot', 'color.match', 'shape.carrot']
const badges: readonly BadgeId[] = ['scholar', 'gardener', 'maker', 'artist', 'master', 'ecohero']

type Check = (value: unknown) => boolean

const isString: Check = (value) => typeof value === 'string'
const isBoolean: Check = (value) => typeof value === 'boolean'
const isFiniteNumber = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value)
const isCount: Check = (value) => isFiniteNumber(value) && Number.isInteger(value) && value >= 0
const oneOf = (values: readonly unknown[]): Check => (value) => values.includes(value)
const arrayOf = (check: Check): Check => (value) => {
  if (!Array.isArray(value)) return false
  // Iteration visits holes, which JSON would serialize as null.
  for (const entry of value) {
    if (!check(entry)) return false
  }
  return true
}

function record(fields: Record<string, Check>): Check {
  const entries = Object.entries(fields)
  return (value) => {
    if (value === null || typeof value !== 'object' || Array.isArray(value)) return false
    const data = value as Record<string, unknown>
    return Object.keys(data).length === entries.length &&
      entries.every(([key, check]) => Object.hasOwn(data, key) && check(data[key]))
  }
}

const position = record({ x: isFiniteNumber, y: isFiniteNumber, z: isFiniteNumber })
const itemCount = oneOf([0, 1])
const painting = record({ id: isString, title: isString, createdAt: isFiniteNumber })

const saveShape = record({
  version: oneOf([SAVE_VERSION]),
  player: record({ name: isString, preset: oneOf([0, 1, 2]) }),
  world: record({
    sceneId: oneOf(['village', 'factory']),
    positions: record({ village: position, factory: position }),
    unlockedZones: arrayOf(oneOf(zones)),
  }),
  quest: record({ chapter: oneOf(CHAPTER_ORDER) }),
  inventory: record({
    seeds: itemCount, carrots: itemCount, crayonBoxes: itemCount,
    planted: isBoolean, waterings: oneOf([0, 1, 2, 3]),
  }),
  progress: record({
    lessonsDone: arrayOf(oneOf(lessons)),
    factoryStepsDone: arrayOf(oneOf(FACTORY_STEP_ORDER)),
  }),
  rewards: record({
    stars: isCount, greenPoints: isCount, badges: arrayOf(oneOf(badges)), awarded: arrayOf(isString),
  }),
  paintings: arrayOf(painting),
  settings: record({
    muted: isBoolean,
    volume: (value) => isFiniteNumber(value) && value >= 0 && value <= 1,
    reducedMotion: isBoolean,
  }),
  flags: record({
    certificateSeen: isBoolean,
    creditsSeen: isBoolean,
    certificateAt: (value) => value === null || isFiniteNumber(value),
  }),
})
const envelopeShape = record({ state: saveShape, version: oneOf([SAVE_VERSION]) })

export function assertSaveShape(state: SaveState): void {
  if (!saveShape(state)) throw new Error('Invalid save shape')
}

export function sanitizeStoredSave(raw: string | null, version: number): SaveState | null {
  if (raw === null || version !== SAVE_VERSION) return null
  try {
    const envelope: unknown = JSON.parse(raw)
    if (!envelopeShape(envelope)) return null
    // Every field was checked by the schema above; gameplay invariants are separate.
    const { state } = envelope as { state: SaveState }
    assertDurableInvariants(state)
    return state
  } catch {
    return null
  }
}

// Keep the last known value for unreadable storage. Failed writes/removals also
// take precedence over readable but stale browser data.
const memory = new Map<string, { raw: string | null; pending: boolean }>()

function writeBrowser(name: string, raw: string | null): void {
  try {
    if (raw === null) localStorage.removeItem(name)
    else localStorage.setItem(name, raw)
    memory.set(name, { raw, pending: false })
  } catch {
    memory.set(name, { raw, pending: true })
  }
}

export const saveStorage: PersistStorage<SaveState, void> = {
  getItem(name) {
    const cached = memory.get(name)
    let raw = cached?.raw ?? null
    if (cached?.pending) {
      writeBrowser(name, cached.raw)
    } else {
      try {
        raw = localStorage.getItem(name)
        memory.set(name, { raw, pending: false })
      } catch {
        // Keep the in-memory copy when browser storage is unreadable.
      }
    }
    const state = sanitizeStoredSave(raw, SAVE_VERSION)
    return state === null ? null : { state, version: SAVE_VERSION }
  },
  setItem(name, value) {
    writeBrowser(name, JSON.stringify(value))
  },
  removeItem(name) {
    writeBrowser(name, null)
  },
}
