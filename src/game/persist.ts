import type { PersistStorage, StorageValue } from 'zustand/middleware'
import {
  CAMERA_MODES,
  CAMERA_SENSITIVITY_MAX,
  CAMERA_SENSITIVITY_MIN,
} from './cameraSettings'
import { assertDurableInvariants, CHAPTER_ORDER, FACTORY_STEP_ORDER } from './invariants'
import type { BadgeId, LessonId, SaveState, ZoneId } from './types'

export const SAVE_VERSION = 1
export const PAINTINGS_STORAGE_KEY = 'ecocrayon-paintings-v1'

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

function record(fields: Record<string, Check>, optional: Record<string, Check> = {}): Check {
  const entries = Object.entries(fields)
  const optionalEntries = Object.entries(optional)
  return (value) => {
    if (value === null || typeof value !== 'object' || Array.isArray(value)) return false
    const data = value as Record<string, unknown>
    if (!entries.every(([key, check]) => Object.hasOwn(data, key) && check(data[key]))) return false
    return Object.keys(data).every((key) => {
      if (entries.some(([name]) => name === key)) return true
      const entry = optionalEntries.find(([name]) => name === key)
      return entry !== undefined && entry[1](data[key])
    })
  }
}

const position = record({ x: isFiniteNumber, y: isFiniteNumber, z: isFiniteNumber })
const itemCount = oneOf([0, 1])
const painting = record({ id: isString, title: isString, createdAt: isFiniteNumber })
const cameraSettings = record({
  mode: oneOf(CAMERA_MODES),
  sensitivity: (value) => isFiniteNumber(value)
    && value >= CAMERA_SENSITIVITY_MIN
    && value <= CAMERA_SENSITIVITY_MAX,
})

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
  settings: record(
    {
      muted: isBoolean,
      volume: (value) => isFiniteNumber(value) && value >= 0 && value <= 1,
      reducedMotion: isBoolean,
    },
    { camera: cameraSettings },
  ),
  flags: record({
    certificateSeen: isBoolean,
    creditsSeen: isBoolean,
    certificateAt: (value) => value === null || isFiniteNumber(value),
  }),
})
const envelopeShape = record({ state: saveShape, version: oneOf([SAVE_VERSION]) })

function decodeStoredSave(raw: string): SaveState {
  const envelope: unknown = JSON.parse(raw)
  if (!envelopeShape(envelope)) throw new Error('Invalid save shape')
  return (envelope as { state: SaveState }).state
}

export function encodeStoredSave(value: StorageValue<SaveState>): { raw: string; state: SaveState } {
  if (!envelopeShape(value)) throw new Error('Invalid save shape')
  const raw = JSON.stringify(value)
  // Validate the serialized envelope too: a prototype serializer can change the shape.
  return { raw, state: decodeStoredSave(raw) }
}

export function sanitizeStoredSave(raw: string | null, version: number): SaveState | null {
  if (raw === null || version !== SAVE_VERSION) return null
  try {
    const state = decodeStoredSave(raw)
    assertDurableInvariants(state)
    return state
  } catch {
    return null
  }
}

// Null is a confirmed missing key (or pending removal). Undefined means no
// browser value was confirmed (or no operation is pending).
const confirmedValues = new Map<string, string | null>()
const pendingValues = new Map<string, string | null>()

function writeBrowser(name: string, raw: string | null): void {
  try {
    if (raw === null) localStorage.removeItem(name)
    else localStorage.setItem(name, raw)
    confirmedValues.set(name, raw)
    pendingValues.delete(name)
  } catch {
    pendingValues.set(name, raw)
  }
}

function readBrowser(name: string): string | null | undefined {
  try {
    return localStorage.getItem(name)
  } catch {
    return undefined
  }
}

function readWithFallback(name: string): string | null {
  const browser = readBrowser(name)
  const confirmed = confirmedValues.get(name)
  const pending = pendingValues.get(name)
  if (browser === undefined) return pending !== undefined ? pending : confirmed ?? null

  // With no baseline, preserve an existing browser value and only retry against an empty key.
  if (pending !== undefined && browser === (confirmed ?? null)) {
    writeBrowser(name, pending)
    return pending
  }
  confirmedValues.set(name, browser)
  pendingValues.delete(name)
  return browser
}

// Painting images are a best-effort companion store; the validated main save is authoritative.
export function clearStoredPaintings(): void {
  try {
    localStorage.removeItem(PAINTINGS_STORAGE_KEY)
  } catch {
    // Storage may be unavailable; the in-memory save has already been replaced.
  }
}

export const saveStorage: PersistStorage<SaveState, void> = {
  getItem(name) {
    const state = sanitizeStoredSave(readWithFallback(name), SAVE_VERSION)
    return state === null ? null : { state, version: SAVE_VERSION }
  },
  setItem(name, value) {
    const { raw, state } = encodeStoredSave(value)
    assertDurableInvariants(state)
    writeBrowser(name, raw)
  },
  removeItem(name) {
    writeBrowser(name, null)
  },
}
