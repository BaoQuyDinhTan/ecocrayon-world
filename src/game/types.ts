export type ZoneId = 'plaza' | 'school' | 'garden' | 'factory' | 'studio' | 'gallery'
export type Chapter = 'intro' | 'school' | 'garden' | 'factory' | 'studio' | 'gallery' | 'complete'
export type LessonId = 'name.carrot' | 'color.match' | 'shape.carrot'
export type FactoryStepId = 'receive' | 'wash' | 'cut' | 'dry' | 'grind' | 'mix' | 'pour' | 'pack'
export type BadgeId = 'scholar' | 'gardener' | 'maker' | 'artist' | 'master' | 'ecohero'
export type RewardId =
  | `lesson.${LessonId}`
  | `badge.${BadgeId}`
  | `gp.water.${1 | 2 | 3}`
  | 'item.seeds'
  | 'item.carrot'
  | 'item.crayonbox'
  | 'cert.maker'
  | 'cert.gardener'
  | 'cert.scientist'
  | 'cert.ambassador'

export type PanelId =
  | 'school'
  | 'factory'
  | 'studio'
  | 'gallery'
  | 'bag'
  | 'settings'
  | 'pause'
  | 'achievements'
  | 'certificate'
  | 'credits'

export interface Vec3 {
  x: number
  y: number
  z: number
}

export interface PlayerState {
  position: Vec3
  velocity: { x: number; z: number }
  yaw: number
}

export interface InputFrame {
  moveX: number
  moveZ: number
  run: boolean
}

export type Collider =
  | { kind: 'box'; x: number; z: number; hw: number; hd: number }
  | { kind: 'circle'; x: number; z: number; r: number }

export interface CameraResult {
  distance: number
  hidePlayer: boolean
  mode: 'third' | 'close' | 'first'
}

export interface PaintingMeta {
  id: string
  title: string
  createdAt: number
}

/** Derived from `quest.chapter`; never persisted in `SaveState`. */
export interface Objective {
  text: string
  zone: ZoneId
}

export type CameraMode = 'drag' | 'free-look'

export interface CameraSettings {
  mode: CameraMode
  sensitivity: number
}

export interface SaveState {
  version: 1
  player: { name: string; preset: 0 | 1 | 2 }
  world: {
    sceneId: 'village' | 'factory'
    positions: { village: Vec3; factory: Vec3 }
    unlockedZones: ZoneId[]
  }
  quest: { chapter: Chapter }
  inventory: {
    seeds: 0 | 1
    carrots: 0 | 1
    crayonBoxes: 0 | 1
    planted: boolean
    waterings: 0 | 1 | 2 | 3
  }
  progress: { lessonsDone: LessonId[]; factoryStepsDone: FactoryStepId[] }
  rewards: { stars: number; greenPoints: number; badges: BadgeId[]; awarded: string[] }
  paintings: PaintingMeta[]
  settings: {
    muted: boolean
    volume: number
    reducedMotion: boolean
    camera?: CameraSettings
  }
  flags: { certificateSeen: boolean; creditsSeen: boolean; certificateAt: number | null }
}

export type GameEvent =
  | { type: 'TUTORIAL_DONE' }
  | { type: 'LESSON_ANSWERED'; lessonId: LessonId; correct: boolean }
  | { type: 'PLANTED' }
  | { type: 'WATERED' }
  | { type: 'HARVESTED' }
  | { type: 'FACTORY_STEP'; step: FactoryStepId }
  | { type: 'PAINTING_SAVED'; meta: PaintingMeta }
  | { type: 'PAINTING_HUNG'; title: string; at: number }
