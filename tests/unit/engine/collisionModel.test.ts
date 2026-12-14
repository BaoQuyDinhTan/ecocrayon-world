import { describe, expect, it } from 'vitest'
import { cameraBlockerBoxes } from '../../../src/engine/camera/cameraBlockers'
import { collisionDebugEnabled } from '../../../src/engine/collision/CollisionDebug'
import type { CameraVolume, Footprint, WorldModel } from '../../../src/engine/collision/modelTypes'
import {
  FACTORY_MODEL,
  VILLAGE_MODEL,
  modelForScene,
} from '../../../src/engine/collision/worldModels'
import { FACTORY_CAMERA_BLOCKERS } from '../../../src/engine/factory/roomColliders'
import { FACTORY_STATIONS } from '../../../src/game/factory'
import {
  GARDEN_FENCE,
  GARDEN_GATE_PILLARS,
  TREE_SPOTS,
  VILLAGE_COLLIDERS,
} from '../../../src/engine/worldLayout'

const HERO_SOLID_ZONES = ['school', 'factory', 'studio', 'gallery'] as const

function shapeKey(shape: Footprint): string {
  return shape.kind === 'box'
    ? `box:${shape.x}:${shape.z}:${shape.hw}:${shape.hd}`
    : `circle:${shape.x}:${shape.z}:${shape.r}`
}

function blockerBoxKey({ position, size }: { position: readonly number[]; size: readonly number[] }): string {
  return `${position.join(':')}|${size.join(':')}`
}

function cameraVolumeKey({ position, size }: CameraVolume): string {
  return `${position.join(':')}|${size.join(':')}`
}

function expectCameraBlockersCovered(model: WorldModel, boxes: readonly { position: readonly number[]; size: readonly number[] }[]) {
  const represented = new Set(
    model.cameraVolumes
      .filter((volume) => volume.mode === 'blocker')
      .map((volume) => cameraVolumeKey(volume)),
  )
  for (const box of boxes) {
    expect(represented.has(blockerBoxKey(box))).toBe(true)
  }
}

describe('world collision model', () => {
  it('gives every solid and camera volume a stable unique id', () => {
    for (const model of [VILLAGE_MODEL, FACTORY_MODEL]) {
      const solidIds = model.solids.map(({ id }) => id)
      const volumeIds = model.cameraVolumes.map(({ id }) => id)
      expect(new Set(solidIds).size).toBe(solidIds.length)
      expect(new Set(volumeIds).size).toBe(volumeIds.length)
      for (const id of solidIds) expect(id.length).toBeGreaterThan(0)
      for (const id of volumeIds) expect(id.length).toBeGreaterThan(0)
    }
  })

  it('represents every existing village collider with solid data', () => {
    const represented = new Set(VILLAGE_MODEL.solids.map(({ shape }) => shapeKey(shape)))
    for (const collider of VILLAGE_COLLIDERS) {
      expect(represented.has(shapeKey(collider))).toBe(true)
    }
  })

  it('classifies the four walled hero buildings, the garden fence, and every tree trunk', () => {
    const byId = new Map(VILLAGE_MODEL.solids.map((solid) => [solid.id, solid]))
    for (const zone of HERO_SOLID_ZONES) {
      const solid = byId.get(`village.building.${zone}`)
      expect(solid?.category).toBe('building')
      expect(solid?.camera).toBe(true)
      expect(solid?.top).toBeGreaterThan(1.7)
    }

    // The garden is a fenced plot, not a solid building block: its perimeter,
    // pillars, and locked gate are the physical entries.
    expect(VILLAGE_MODEL.solids.filter(({ id }) => id.startsWith('village.garden.fence.')))
      .toHaveLength(GARDEN_FENCE.length)
    expect(VILLAGE_MODEL.solids.filter(({ id }) => id.startsWith('village.garden.pillar.')))
      .toHaveLength(GARDEN_GATE_PILLARS.length)
    expect(VILLAGE_MODEL.solids.filter(({ category }) => category === 'vegetation'))
      .toHaveLength(TREE_SPOTS.length)
  })

  it('represents factory stations and walls as solid volumes', () => {
    const byId = new Map(FACTORY_MODEL.solids.map((solid) => [solid.id, solid]))
    for (const station of FACTORY_STATIONS) {
      const solid = byId.get(`factory.station.${station.id}`)
      expect(solid?.category).toBe('station')
      expect(solid?.camera).toBe(true)
      expect(solid?.shape.kind).toBe('box')
    }
    const walls = FACTORY_MODEL.solids.filter(({ category }) => category === 'wall')
    expect(walls.length).toBeGreaterThanOrEqual(4)
    for (const wall of walls) {
      expect(wall.camera).toBe(true)
      expect(wall.top).toBeGreaterThan(2)
    }
  })

  it('keeps every walkable surface a positive half-step above its base', () => {
    for (const model of [VILLAGE_MODEL, FACTORY_MODEL]) {
      expect(model.surfaces.length).toBeGreaterThan(0)
      for (const surface of model.surfaces) {
        expect(surface.shape.kind).toBe('box')
        expect(surface.top).toBeGreaterThan(0)
        expect(surface.top).toBeLessThanOrEqual(0.3 + 1e-9)
      }
    }
  })

  it('represents every existing camera blocker as a camera volume', () => {
    expectCameraBlockersCovered(VILLAGE_MODEL, cameraBlockerBoxes(true))
    expectCameraBlockersCovered(modelForScene('village', false), cameraBlockerBoxes(false))
    expectCameraBlockersCovered(FACTORY_MODEL, FACTORY_CAMERA_BLOCKERS)
  })

  it('models the factory keep-inside volume and a ceiling blocker', () => {
    const keepInside = FACTORY_MODEL.cameraVolumes.filter(({ mode }) => mode === 'keep-inside')
    expect(keepInside).toHaveLength(1)
    expect(keepInside[0]?.id).toContain('room')

    const ceiling = FACTORY_MODEL.cameraVolumes.find(({ id }) => id.includes('ceiling'))
    expect(ceiling?.mode).toBe('blocker')
    expect(ceiling?.position[1]).toBeGreaterThan(3.5)
    expect(ceiling?.size[1]).toBeGreaterThan(0)
  })

  it('adds the gate bar only while the garden is locked', () => {
    const locked = modelForScene('village', false)
    const open = modelForScene('village', true)
    expect(locked.solids.some(({ id }) => id === 'village.gate.bar')).toBe(true)
    expect(open.solids.some(({ id }) => id === 'village.gate.bar')).toBe(false)
    expect(open).toBe(VILLAGE_MODEL)
  })

  it('gives every interaction anchor a 0.65 m free-circle entry', () => {
    for (const model of [VILLAGE_MODEL, FACTORY_MODEL]) {
      expect(model.interactionClearances.length).toBeGreaterThan(0)
      const ids = model.interactionClearances.map(({ id }) => id)
      expect(new Set(ids).size).toBe(ids.length)
      for (const clearance of model.interactionClearances) {
        expect(clearance.radius).toBe(0.65)
      }
    }
  })
})

describe('collision debug guard', () => {
  it('requires both a dev/hooks build and the explicit query flag', () => {
    expect(collisionDebugEnabled(true, undefined, '?collisionDebug=1')).toBe(true)
    expect(collisionDebugEnabled(false, '1', '?collisionDebug=1')).toBe(true)
    expect(collisionDebugEnabled(true, undefined, '?collisionDebug=0')).toBe(false)
    expect(collisionDebugEnabled(true, undefined, '')).toBe(false)
    expect(collisionDebugEnabled(false, undefined, '?collisionDebug=1')).toBe(false)
    expect(collisionDebugEnabled(false, '0', '?collisionDebug=1')).toBe(false)
  })
})
